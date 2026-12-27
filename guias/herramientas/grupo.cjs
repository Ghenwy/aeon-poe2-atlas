/* Contra un grupo de mapa no gana quien más quita a uno solo, sino quien llega antes y a más. Aquí se simula: doce monstruos en un círculo de tres metros, nueve normales, dos mágicos y un raro, contra el ejército entero mientras tú andas.
   Solo está medido para la Bruja, que es la única clase de la que sabemos el área de todas sus tropas.
     node grupo.cjs    los diez ejércitos de la Bruja, y qué pasa si cambian los supuestos
   Reglas del juego: vida y umbral de un monstruo por nivel, de Path of Building; lo que suben con la rareza, de poe2db (Monster). Congelar pide acumular 2,1 veces el daño de hielo sobre ese umbral, y dura 4 segundos; después, el umbral sube un 500 % durante 14.
   Supuestos nuestros: quien pelea cuerpo a cuerpo tarda seis décimas en llegar, lo mismo que una bomba de Pirómano en caer; las granadas de la Guardia vaal estallan al segundo y medio, y nadie apunta a propósito a quien más le convenga */
const fs = require('fs'), path = require('path'), D = require('./dps.cjs'), { TROPAS } = require('./tropas.cjs'), { asistencias } = require('./asistencias.cjs'), { TIPOS, recibe } = require('./enemigo.cjs');
const misc = fs.readFileSync(path.join(__dirname, 'datos/pob/Misc.lua'), 'utf8'), tabla = n => misc.match(new RegExp(`data\\.${n} = \\{([^}]*)\\}`))[1].split(',').map(Number), VIDA = tabla('monsterLifeTable'), UMBRAL = tabla('monsterPoiseThresholdTable');
// Vida y umbral frente a un monstruo normal. mas: los modificadores del mapa y del propio monstruo le dan algo más de vida
const RAREZA = { n: [1, 1], m: [2.48, 1.26], r: [8, 2.25] }, GRUPO = 'nnnnnnnnnmmr', RADIO = 3, MAS = 1.3, SALTO = 3.5, HIELO = { escala: 2.1, dura: 4, luego: 14, sube: 6 };
/* Cómo reparte cada tropa sus golpes. id: sus datos; fijo: golpes por segundo de quien espera a su recarga. r: radio en metros de lo que estalla; bomba: con Disparo múltiple tira tres, y contamos que dos dan en el mismo.
   salta: a cuántos más alcanza después del primero; tras: lo que le queda al saltar. estalla y parte: radio de la explosión de cada impacto y qué parte del golpe hace. congela: cuánto más acumula. tarda: segundos hasta el primer golpe */
const esquirla = (([golpe, explota]) => explota.hit / golpe.hit)(D.partes(D.M.RaisedSkeletonFrostMage, 60, 'FrostBoltSkeletonMageMinion')), LLEGA = .6;
const cerca = id => ({ id, tarda: LLEGA }), FORMA = {
  guardia: { fijo: .5, r: 1.8, bomba: 1, tarda: 1.5 }, piromano: { id: 'RaisedSkeletonArsonist', r: 1.6, bomba: 1, tarda: LLEGA }, tirador: { id: 'RaisedSkeletonSniper' },
  escarcha: { id: 'RaisedSkeletonFrostMage', salta: 0, estalla: .8, parte: esquirla, congela: 2 }, tormenta: { id: 'RaisedSkeletonStormMage', salta: 2 }, fanatico: { fijo: 1 / 1.4, salta: 0 },
  enjambre: cerca('RavenousSwarm'), espiritus: cerca('SummonedRagingSpirit'), sabueso: cerca('SummonedHellhound'), guerrero: cerca('RaisedSkeletonWarriors'), bruto: cerca('RaisedSkeletonBrute'), segador: cerca('RaisedSkeletonReaver'), eterno: cerca('RaisedZombie')
};
// El ejército de una build ya calculado, repartido en golpes: cuántos lo dan, cada cuánto, de cuánto y a quién alcanzan
function atacantes(ejercito, equipo) {
  return ejercito.filas.filter(f => f.uds && f.andando).map(f => {
    const s = FORMA[f.t], u = TROPAS[f.t]; if (!s) throw Error(`Falta el área de ${u.es}`);
    const a = asistencias(f.sop, u, { e: ejercito.enemigo.andando, clases: ejercito.clases }), rc = recibe('andando', ejercito.enemigo.andando, a.propio), t = u.tipos || { fis: 1 }, lleva = n => f.sop.includes(n);
    const gana = {}; for (const x of equipo.extra || []) if (!x.solo) gana[x.como || 'cao'] = (gana[x.como || 'cao'] || 0) + x.n / 100 * (x.base ? t[x.base] || 0 : 1);
    const parte = x => ((t[x] || 0) + (gana[x] || 0) + (a.gana[x] || 0)) * a.por[x] * rc[x], ritmo = s.fijo || D.dano(D.M[s.id], ejercito.nivelEsbirro).libre.rate * (1 + f.velAndando / 100) * a.velMas, n = Math.round(f.uds * (u.uso || 1)), tres = s.bomba && f.sop.some(x => /^Multishot/.test(x));
    return { t: f.t, n, cada: 1 / ritmo, golpe: f.andando / (n * ritmo * (tres ? 2 : 1)), hielo: parte('fri') / TIPOS.reduce((q, x) => q + parte(x), 0), congela: s.congela || 1, tarda: s.tarda || 0, r: s.r, tiros: tres ? 3 : 1, estalla: s.estalla, parte: s.parte,
      salta: s.salta === undefined ? undefined : s.salta + (lleva('Chain III') || lleva('Pierce III') ? 2 : 0), tras: lleva('Chain III') ? .6 : lleva('Pierce III') ? .8 : 1, circulo: lleva('Wildshards II') ? .25 : 0 };
  });
}
/* Devuelve la media de muchos grupos: cae, segundos hasta que muere el último; libres, la suma de los segundos en que cada monstruo está vivo y puede moverse; quietos, qué parte de su vida pasan congelados; congela, a cuántos antes de que mueran; raro, en cuántos grupos se congela el raro.
   Con la misma semilla sale siempre lo mismo */
function contra(tropas, nivel, { grupo = GRUPO, radio = RADIO, mas = MAS, veces = 200 } = {}) {
  let semilla = 12345; const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647, lejos = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), R = { cae: 0, libres: 0, quietos: 0, congela: 0, raro: 0 };
  for (let v = 0; v < veces; v++) {
    const M = [...grupo].map(k => { const g = 2 * Math.PI * azar(), d = radio * Math.sqrt(azar()); return { k, x: d * Math.cos(g), y: d * Math.sin(g), vida: VIDA[nivel - 1] * RAREZA[k][0] * mas, umbral: UMBRAL[nivel - 1] * RAREZA[k][1], lleva: 0, hasta: 0, inmune: 0 }; }), cola = tropas.flatMap(q => Array.from({ length: q.n }, () => ({ q, t: azar() * q.cada + q.tarda })));
    let vivos = M, t = 0;
    const da = (m, q, parte) => { if (m.vida <= 0) return; const golpe = q.golpe * parte; m.vida -= golpe; if (t < m.hasta) return; m.lleva += golpe * q.hielo * q.congela * HIELO.escala / (m.umbral * (t < m.inmune ? HIELO.sube : 1)); if (m.lleva >= 1) { m.lleva = 0; m.hasta = t + HIELO.dura; m.inmune = m.hasta + HIELO.luego; if (m.vida > 0) { R.congela++; if (m.k === 'r' && !m.ya) { m.ya = 1; R.raro++; } } } };
    while (vivos.length) {
      const e = cola.reduce((a, b) => b.t < a.t ? b : a), { q } = e, pasa = e.t - t; for (const m of vivos) { const quieto = Math.max(0, Math.min(e.t, m.hasta) - t); R.quietos += quieto; R.libres += pasa - quieto; } t = e.t; e.t += q.cada;
      const o = vivos[Math.floor(azar() * vivos.length)], impacta = (m, parte) => { da(m, q, parte); if (q.estalla) for (const w of vivos) if (w !== m && lejos(w, m) <= q.estalla) da(w, q, parte * q.parte); };
      if (q.r) for (let i = 0; i < q.tiros; i++) { const g = 2 * Math.PI * azar(), c = i ? { x: o.x + 1.6 * Math.cos(g), y: o.y + 1.6 * Math.sin(g) } : o; for (const m of vivos) if (lejos(m, c) <= q.r) da(m, q, 1); }
      else { const ya = new Set([o]); let u = o; impacta(o, 1); for (let i = 0; i < (q.salta || 0); i++) { const s = vivos.filter(m => !ya.has(m) && lejos(m, u) <= SALTO).sort((a, b) => lejos(a, u) - lejos(b, u))[0]; if (!s) break; ya.add(s); u = s; impacta(s, q.tras); }
        // Ocho proyectiles más, uno de cada cuatro lanzamientos: contamos que da la mitad
        if (q.circulo && azar() < q.circulo) for (let i = 0; i < 4; i++) impacta(vivos[Math.floor(azar() * vivos.length)], 1); }
      vivos = vivos.filter(m => m.vida > 0);
    }
    R.cae += t;
  }
  return { cae: R.cae / veces, libres: R.libres / veces, quietos: R.quietos / (R.quietos + R.libres), congela: R.congela / veces, raro: R.raro / veces / [...grupo].filter(k => k === 'r').length };
}
// Los monstruos con los que se mide cada etapa: los de los primeros mapas y los de los altos
const NIVEL = { mapas: 70, final: 80 }, mide = (b, op) => Object.fromEntries(Object.entries(NIVEL).map(([e, n]) => [e, contra(atacantes(b.ejercito[e], b.equipoDe(e)), n, op)]));
module.exports = { FORMA, NIVEL, GRUPO, atacantes, contra, mide };
if (require.main === module) {
  const { evalua } = require('./evalua.cjs'), { builds } = require('./plan-calculo.cjs'), ids = Object.keys(builds).filter(id => /^bruja-/.test(id)), L = ids.map(id => ({ id, ejercito: evalua(id).ejercito, equipoDe: e => builds[id].equipo[e] })), n1 = x => x.toFixed(1).padStart(5), CASOS = [['como lo contamos', {}], ['un grupo más junto', { radio: 2 }], ['un grupo más suelto', { radio: 5 }], ['veinte monstruos', { grupo: 'n'.repeat(16) + 'mmmr' }], ['tres raros', { grupo: 'nnnnnnmmmrrr' }], ['el doble de vida', { mas: 2 * MAS }]];
  for (const [n, op] of CASOS) { console.log('\n' + n); for (const [id, r] of L.map(b => [b.id, mide(b, op)]).sort((a, b) => a[1].mapas.libres * a[1].final.libres - b[1].mapas.libres * b[1].final.libres)) console.log(`  ${id.padEnd(22)} ${Object.entries(r).map(([e, x]) => `${e}: cae en ${x.cae.toFixed(2)} s, libres ${n1(x.libres)}, quietos ${Math.round(100 * x.quietos)} %, congela ${n1(x.congela)}`).join(' · ')}`); }
}
