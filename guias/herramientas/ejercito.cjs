// Cuántos esbirros caben y cuánto pegan, con el equipo y el árbol de cada build.
const { TROPAS } = require('./tropas.cjs'), { TIPOS, ELEM, recibe, remate } = require('./enemigo.cjs'), { asistencias, estado } = require('./asistencias.cjs'), { MODS } = require('./bestias.cjs');
// Sitio para pelear cuerpo a cuerpo alrededor de un jefe: dos filas de esqueletos. Es una estimación nuestra
const CORRO = 24;
const tot = (l, f = () => true) => (l || []).filter(f).reduce((t, x) => t + x.n, 0), SIN_OFRENDA = x => !/^Ofrenda/.test(x.de) && !x.mano;
const valePara = u => x => !x.solo || !!({ muertos: u.muerto, comp: u.comp, resto: !u.comp, temporal: u.temporal, ataque: u.ataque, hechizo: u.hechizo })[x.solo];
// Cargas de Titiritero que mantiene la build: cada una acelera un 3 % a todos los esbirros y sube un 10 % las órdenes durante 8 segundos
const titiritero = (S, mandos = 0) => mandos ? Math.min(5 + (S.Pm || 0), (S.Pc || 0) / 100 * mandos * 8) * (1 + (S.Pe || 0) / 100) : 0;
// Cada hueco de joya cuenta como un zafiro raro: 10 % de daño y 3 % de velocidad de esbirros
const JOYA = { inc: 10, vel: 3, tope: 8 };
// Un golpe crítico de esbirro pega el doble. La base es un 5 % para todos, así que solo cuenta lo que pasa de ahí. C: aumento del daño crítico que da el árbol. mas: el que da el equipo. base y por: lo que cambia una asistencia
const critico = (p, C = 0, mas = 0, base = 1, por = 1) => p === 0 ? 1 / (1 + .05 * (1 + C / 100)) : p > 5 || mas ? (1 + Math.min(100, p) / 100 * base * (1 + (C + mas) / 100) * por) / (1 + .05 * (1 + C / 100)) : 1;
// Lo que unas tropas dan a las demás: las auras de las bestias domadas, una de cada clase, y el aullido del lobo azmeriano
function conAuras(b, plan) {
  const auras = [...new Set(plan.flatMap(g => g.mods || []))].map(n => MODS[n]).filter(m => m.aura), animan = plan.map(g => TROPAS[g.t]).filter(u => u.anima); if (!auras.length && !animan.length) return b;
  return { ...b, vel: [...(b.vel || []), ...auras.filter(m => m.aura.vel).map(m => ({ de: m.es, n: m.aura.vel }))], incFis: [...(b.incFis || []), ...auras.filter(m => m.aura.incFis).map(m => ({ de: m.es, n: m.aura.incFis }))], extra: [...(b.extra || []), ...animan.map(u => ({ de: u.es, n: u.anima, como: 'fis' }))] };
}
/* Llamas de Chayula. Cada una que recoges da un 7 % del daño como caos durante 8 segundos, hasta diez a la vez, y con la Máscara hueca o Remanentes altruistas se lo da a los aliados que tengas cerca.
   Cuántas recoges es lo menos seguro: contamos dos de cada tres con el alcance de Elección de poder y Remanentes armónicos II, y más con las pasivas que lo suben. Quien las juega dice que así mantiene las diez.
   Cuántas hay encendidas de media: las que recoges en 8 segundos, contando que llegan al azar y que se pierden las que pasan de diez */
const LLAMA = { da: 7, dura: 8, tope: 10, coge: .523 }, encendidas = m => { let p = Math.exp(-m), junta = 0, r = 0; for (let k = 0; k < LLAMA.tope; k++) { junta += p; r += 1 - junta; p *= m / (k + 1); } return r; };
const llamas = (l, S) => {
  if (!l) return null; const coge = 1 - Math.exp(-LLAMA.coge * (1 + (l.alcance + (S.Rr || 0)) / 100)), n = encendidas(LLAMA.dura / l.cada * (1 + (l.otra + (S.Ro || 0)) / 100) * (1 + (S.Rd || 0) / 100) * coge), da = LLAMA.da * (1 + (l.efecto + (S.Rf || 0)) / 100);
  return { n, da, coge, suma: n * da * (l.parte || 1) };
};
/* Prepara el cálculo de una build y devuelve una función que lo resuelve para una suma de pasivas S. Es la misma cuenta que usa el buscador de árboles.
   b: { nivel, espiritu, pctEspiritu, efi, masEfi, inc, incOrden, vel, extra, mas, limite, cd, recarga, proyectiles, ofrenda, arma, fuerza, destreza, crit, danoCrit, gloria } son listas [{de, n, solo?}] con lo que da el equipo y la ascendencia.
      extra: gana n % del daño como otro tipo: como = 'cao' si no se dice; base = 'fis' si solo cuenta el daño físico. enemigo: { siempre, jefe }: lo que le hacen tu ascendencia y tus maldiciones.
      plan: [{ t: tropa, n: número | 'resto', pagados: sin las unidades que regala un cetro, sop: asistencias, mods: modificadores de una bestia domada, uso, nivel: el de su gema, si no es de esbirros, baja: niveles del equipo que no le llegan, porque se levanta con el otro juego de armas, ordenes, usaOrdenes: qué parte de sus órdenes le das, manos, maldice, lejos: gasta su Espíritu y no alcanza a nadie }] en orden de prioridad.
      estandarte: { mas, vel, dura, larga, pide, gloria }: el de guerra, que solo cuenta contra jefes. Lo que da a los ataques, segundos que dura, lo que lo alarga su asistencia, la gloria que pide, 100 si no se dice, y la que gana por segundo antes de los aumentos de la lista gloria.
      llamas: { cada: segundos entre una y otra, efecto, otra y alcance: lo que ya dan la gema, sus asistencias y la ascendencia, parte: las que son moradas, si no son todas }.
      furia: la Furia que mantienes sin hacer nada. viales: huecos de vial vacíos, para el Flujo sagrado.
      recarga: recuperación de enfriamiento de esbirros, que acelera también las órdenes y a quien espera a su recarga, como la Guardia vaal. proyectiles: probabilidad de lanzar uno más. ofrenda: efecto de las ofrendas.
      perfil.golpeas: contra jefes pegas tú, y cuentan las pasivas que piden haber golpeado hace poco.
      perfil.joyaCrit: aumento del daño crítico de esbirros que llevan tus joyas en lugar de resistencias. Solo cuenta para quien pasa del 5 % de crítico de todos.
      fino: reparte el Espíritu sin redondear a esbirros enteros. Sirve para comparar, porque un punto más o menos no hace saltar el resultado.
   Devuelve { andando, jefe }: daño por segundo contra un raro sin tocar nada, y contra un jefe con ofrendas, órdenes y todo lo que se lanza a mano. */
// Estandarte de guerra: qué parte del tiempo está clavado y cuánto sube el árbol lo que da
const estandarte = (e, S, mas) => e ? { parte: Math.min(1, e.dura * (e.larga || 1) * (1 + (S.Bd || 0) / 100) * e.gloria * (1 + ((S.Bg || 0) + mas) / 100) / (e.pide || 100)), k: 1 + (S.Be || 0) / 100 } : { parte: 0, k: 1 };
function prepara(b, perfil = {}) {
  const plan = b.plan.filter(g => g.n !== 0); b = conAuras(b, plan); const debil = ((b.enemigo || {}).siempre || {}).critico || 0; const ESC = Object.fromEntries(['andando', 'jefe'].map(n => [n, estado(plan.filter(g => !g.lejos), TROPAS, b.enemigo, n, b.electrocutado)])), clases = new Set(plan.filter(g => TROPAS[g.t].muerto && TROPAS[g.t].revive).map(g => /^Spectre: /.test(TROPAS[g.t].en) ? 'espectro' : g.t)).size, nivel = Math.min(40, 20 + tot(b.nivel)), ruido = perfil.ofrendas ? 1 : 0;
  const base = { esp: tot(b.espiritu), pct: tot(b.pctEspiritu), fue: tot(b.fuerza), dex: tot(b.destreza), cd: tot(b.cd) + tot(b.recarga), recarga: tot(b.recarga), proy: tot(b.proyectiles) / 100, ofrenda: tot(b.ofrenda), incFis: tot(b.incFis), incOrden: tot(b.incOrden), gloria: tot(b.gloria), rem: { andando: remate('andando', ESC.andando.e), jefe: remate('jefe', ESC.jefe.e) } }, red = b.fino ? x => x : Math.round, ent = b.fino ? x => x : Math.floor;
  const filas = plan.map(g => {
    const u = TROPAS[g.t], mods = (g.mods || []).map(n => MODS[n]), vale = valePara(u), [aA, a] = ['andando', 'jefe'].map(n => asistencias(g.sop, u, { e: ESC[n].e, clases, extraen: ESC[n].extraen, veneno: ESC[n].e.veneno })), nv = Math.min(40, (g.nivel || nivel - (g.baja || 0)) + a.nivel), p = u.dps(Math.min(80, 2 * nv)), t = u.tipos || { fis: 1 }, k = u.comp ? 1 : 0, manos = !!(u.manos || g.manos);
    const equipo = {}; for (const x of (b.extra || []).filter(vale)) equipo[x.como || 'cao'] = (equipo[x.como || 'cao'] || 0) + x.n / 100 * (x.base ? t[x.base] || 0 : 1); for (const m of mods) for (const x in m.gana) equipo[x] = (equipo[x] || 0) + m.gana[x] / 100;
    const mas = (b.mas || []).filter(vale).reduce((r, x) => r * x.n, 1) * (u.calidad || 1) * (u.rabia && a.furia ? 1 + .3 * u.rabia : 1) * (g.factor || 1) * (u.explota && base.proy ? 1 + base.proy / (a.disparos ? 3 : 1.5) : 1) * (u.porDolencia ? 1 + u.porDolencia(nv) / 100 * (b.dolencias || 3) : 1);
    const escena = (n, a) => { const r = recibe(n, ESC[n].e, a.propio), parte = x => ((t[x] || 0) + (equipo[x] || 0) + (a.gana[x] || 0)) * a.por[x] * r[x], suma = u.dot ? r.cao * a.masDot : TIPOS.reduce((s, x) => s + parte(x), 0), k = mas * a.mas * base.rem[n]; return { m: suma * k, fis: u.dot ? 0 : parte('fis') / suma, cao: u.dot ? 0 : a.por.cao * r.cao * k / 100 }; };
    const arma = u.ataque ? tot(b.arma, vale) : 0, uso = g.uso ?? u.uso ?? 1, velQuieta = tot((b.vel || []).filter(SIN_OFRENDA), vale) + a.vel + (u.rabia && a.furia ? 90 * u.rabia : 0), incQuieto = tot((b.inc || []).filter(SIN_OFRENDA), vale), velMod = mods.reduce((s, m) => s + (m.vel || 0), u.vel || 0), incMod = mods.reduce((s, m) => s + (m.inc || 0), 0), pc = a.nunca ? 0 : (u.critico || 5) * (1 + (tot(b.crit, vale) + mods.reduce((s, m) => s + (m.crit || 0), 0)) / 100) * a.critMas + debil;
    return { g, u, k, manos, p, uso, nv, gig: a.gigante ? 1.2 : 1, tE: ELEM.reduce((s, x) => s + (t[x] || 0), 0), tF: t.fis || 0, andando: escena('andando', aA), jefe: escena('jefe', a), velMas: a.velMas, mix: (p.auto + arma * p.golpes) * uso, fijo: (p.autoCd + arma * p.golpesCd) * uso, topeFijo: p.topeCd || 0,
      pc, critBase: a.critBase, critPor: a.critPor, danoCrit: tot(b.danoCrit, vale) + (u.critDano || 0), velQ: velQuieta + velMod, vel: tot(b.vel, vale) + a.vel + velMod + (u.rabia && a.furia ? 90 * u.rabia : 0), incQ: incQuieto + incMod, inc: tot(b.inc, vale) + incMod, efi: tot(b.efi, vale) + (u.efi || 0), masEfi: (b.masEfi || []).filter(vale).reduce((r, x) => r * x.n, 1), coste: (typeof u.coste === 'function' ? u.coste(nv) : u.coste || 0) * (g.reserva || 1) * a.reserva, pct: (u.pct || 0) * (g.reserva || 1) * a.reserva,
      unidades: u.unico ? (g.uds || (typeof u.unidades === 'function' ? u.unidades(nv) : u.unidades) || 1) + a.limite : 0, limite: u.temporal && !u.porBarrera ? tot(b.limite) : null, vida: tot(b.vida, vale), cd: base.cd + a.cd, topeCd: u.topeOrden ? u.topeOrden(nv) : 1e9, masOrden: a.masOrden, dex: u.dex || 0, fue: u.fue || 0, golpeOrden: g.ordenes ? p.ordenGolpe * g.ordenes : 0, dpsOrden: p.ordenDps * (g.usaOrdenes || 0), empala: { andando: aA.empala, jefe: a.empala }, ritmo: (u.ataque ? p.ritmo * a.velMas : 0) * uso * a.extrae, ritmoCd: (u.ataque ? p.ritmoCd : 0) * uso * a.extrae };
  });
  return function resuelve(S = {}, detalle = false) {
    const At = 5 * (S.At || 0), fue = base.fue + (S.Fu || 0) + (perfil.fuerza ? At : 0), dex = base.dex + (S.De || 0) + (perfil.destreza ? At : 0), J = Math.min(JOYA.tope, S.J || 0), ti = titiritero(S, perfil.mandos), furia = tot(b.furia) && tot(b.furia) + (S.Fm || 0), gig = S.G || b.gigante ? 1.2 : 1, ll = llamas(b.llamas, S), kl = ll ? ll.suma : 0;
    const total = red((base.esp * (1 + (base.pct + (S.Sp || 0)) / 100) + (S.Spf || 0) + 40 * Math.max(0, Math.min(6 - (b.viales ?? 6), S.Cv || 0))) * (b.masEspiritu || 1)); const band = estandarte(plan.some(g => g.t === 'estandarte') && b.estandarte, S, base.gloria); let libre = total, andando = 0, jefe = 0, bulto = 0, suelo = 0; const E = { andando: [0, 0, 0], jefe: [0, 0, 0] }; const filasD = detalle ? [] : null;
    // Empalar guarda un 30 % del golpe físico y lo cobra el siguiente golpe de otra tropa: [daño guardado, golpes que empalan, golpes que cobran]
    const conLlamas = r => r.m + r.cao * kl, fisico = r => kl ? r.fis * r.m / conLlamas(r) : r.fis;
    const apunta = (n, f, dano, golpes) => { const x = E[n]; if (f.empala[n]) { x[0] += dano * fisico(f[n]) * f.empala[n]; x[1] += golpes; } else x[2] += golpes; }, cobra = ([, a, c]) => Math.min(1, c / Math.max(1e-9, a));
    for (const f of filas) { const { u, g, k } = f, efi = u.ajena ? 1 : (1 + (f.efi + (S.E || 0) - (S.Em || 0) + k * (S.Ke || 0)) / 100) * f.masEfi, coste = red((f.pct ? total * f.pct / 100 : f.coste) / efi), gratis = g.pagados ? 0 : u.gratis || 0;
      let grupos = u.unico ? 1 : g.n === 'resto' ? ent(libre / Math.max(1, coste)) + gratis : g.n, gasto = Math.max(0, grupos - gratis) * coste, parte = 1;
      // Lo que no cabe se queda fuera. En modo fino cuenta solo la parte que se puede pagar
      if (gasto > libre + 1e-6) { if (u.unico) { if (!b.fino) { if (detalle) filasD.push({ t: g.t, es: u.es, en: u.en, sop: g.sop || [], uds: 0, coste, gasto: 0, andando: 0, jefe: 0, orden: 0, guarda: [0, 0] }); continue; } gasto = Math.max(0, libre); parte = gasto / coste; } else { grupos = ent(Math.max(0, libre) / coste) + gratis; gasto = Math.max(0, grupos - gratis) * coste; } } libre -= gasto;
      const uds = g.lejos ? 0 : u.unico ? f.unidades * parte + (f.limite === null ? 0 : f.limite + (S.Tl || 0)) : grupos;
      const inc = (S.D || 0) + JOYA.inc * J + k * (S.Kd || 0) + ruido * (S.Do || 0) + (S.Fd || 0) * furia + f.fue * fue, vel = (S.S || 0) + JOYA.vel * J + (u.hechizo ? (S.Sc || 0) - (S.Scm || 0) : (S.Sa || 0) - (S.Sam || 0) + (u.ataque ? (S.Fs || 0) * Math.floor(furia / 5) : 0)) + k * (S.Ks || 0) + f.dex * dex, kx = k * (S.Kx || 0), crit = critico(f.pc, S.C, f.danoCrit + (u.critico || debil ? (perfil.joyaCrit || 0) * J : 0), f.critBase, f.critPor);
      const mult = (r, i) => (conLlamas(r) + r.cao * ((S.Xe || 0) * f.tE + (S.Xf || 0) * f.tF + kx)) * (1 + (i + ((S.Dp || 0) + base.incFis) * fisico(r)) / 100) * (gig > 1 ? 1.2 : f.gig) * crit;
      // Lo que espera a su recarga vuelve antes con recuperación, hasta lo que tarda en lanzarlo
      const vuelve = v => Math.max(1, Math.min(1 + (base.recarga + (S.Cg || 0)) / 100, f.topeFijo * (1 + v / 100) * f.velMas)), ofrenda = 1 + (base.ofrenda + (S.Oe || 0)) / 100, incJ = f.incQ + (f.inc - f.incQ) * ofrenda, velJ = f.velQ + (f.vel - f.velQ) * ofrenda;
      const quieto = f.manos ? 0 : (f.mix * (1 + (f.velQ + vel) / 100) * f.velMas + f.fijo * vuelve(f.velQ + vel)) * mult(f.andando, f.incQ + inc) * uds, alza = u.ataque && band.parte ? b.estandarte : null, pega = perfil.golpeas ? S.X || 0 : 0, golpea = v => f.mix * (1 + (velJ + vel + 3 * ti + v) / 100) * f.velMas + f.fijo * vuelve(velJ + vel + 3 * ti + v), todo = (alza ? golpea(0) * (1 - band.parte) + golpea(alza.vel * band.k) * (1 + alza.mas * band.k / 100) * band.parte : golpea(0)) * mult(f.jefe, incJ + inc + pega) * uds;
      const orden = f.golpeOrden || f.dpsOrden ? (f.golpeOrden + f.dpsOrden * Math.min(1 + (f.cd + (S.Cd || 0) + (S.Cg || 0)) / 100, f.topeCd) * uds) * mult(f.jefe, incJ + inc + pega + 10 * ti + base.incOrden + (S.Dc || 0) + (perfil.tipos || 0) * (S.Dt || 0)) * f.masOrden * (alza ? 1 + alza.mas * band.k / 100 * band.parte : 1) : 0;
      if (!f.manos) apunta('andando', f, quieto, (f.ritmo * (1 + (f.velQ + vel) / 100) + f.ritmoCd * vuelve(f.velQ + vel)) * uds); apunta('jefe', f, todo, (f.ritmo * (1 + (velJ + vel + 3 * ti) / 100) + f.ritmoCd * vuelve(velJ + vel + 3 * ti)) * uds);
      andando += quieto; jefe += todo + orden; if (u.bulto) { bulto += u.bulto * uds * f.uso; suelo += todo; }
      if (detalle) filasD.push({ t: g.t, manos: f.manos, es: u.es, en: u.en, sop: g.sop || [], uds: Math.round(uds), coste, gasto, andando: quieto, jefe: todo, orden, suelo: !!u.bulto, guarda: [f.manos ? 0 : quieto * fisico(f.andando) * f.empala.andando, todo * fisico(f.jefe) * f.empala.jefe], vida: Math.round(f.p.vida * (1 + (f.vida + (S.L || 0) + k * (S.Kl || 0)) / 100) * gig), vuelve: vuelve(f.velQ + vel), inc: Math.round(incJ + inc), vel: Math.round(velJ + vel), velAndando: Math.round(f.velQ + vel), efi: Math.round((efi - 1) * 100) }); }
    // Alrededor de un jefe no cabe un número cualquiera de esqueletos cuerpo a cuerpo
    const cA = cobra(E.andando), cJ = cobra(E.jefe), cabe = Math.min(1, CORRO / Math.max(1e-9, bulto)); andando += E.andando[0] * cA; jefe += E.jefe[0] * cJ - suelo * (1 - cabe);
    if (detalle) for (const x of filasD) { const [a, j] = x.guarda; x.andando = Math.round(x.andando + a * cA); x.jefe = Math.round(x.jefe * (x.suelo ? cabe : 1) + j * cJ + x.orden); x.orden = Math.round(x.orden); delete x.guarda; delete x.suelo; }
    return detalle ? { ...(ll ? { llamas: ll } : {}), nivel, nivelEsbirro: 2 * nivel, espiritu: total, libre, clases, enemigo: { andando: ESC.andando.e, jefe: ESC.jefe.e }, filas: filasD, andando: Math.round(andando), jefe: Math.round(jefe) } : { andando, jefe };
  };
}
// Una tropa que no cabe no cuenta para Congregación ni le hace nada al enemigo: se repite la cuenta sin ella y su fila se queda a cero
const calcula = (b, S, perfil) => {
  const r = prepara(b, perfil)(S, true), caben = new Set(r.filas.filter(f => f.uds).map(f => f.t)); if (caben.size === r.filas.length) return r;
  const q = prepara({ ...b, plan: b.plan.filter(g => caben.has(g.t)) }, perfil)(S, true); return { ...q, filas: r.filas.map(f => q.filas.find(x => x.t === f.t) || f) };
};
module.exports = { TROPAS, JOYA, prepara, calcula, titiritero, tot };
