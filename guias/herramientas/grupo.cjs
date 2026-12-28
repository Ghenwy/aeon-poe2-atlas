/* Contra un grupo de mapa no gana quien más quita a uno solo, sino quien llega antes y a más. Aquí se simula: doce monstruos en un círculo de tres metros, nueve normales, dos mágicos y un raro, contra el ejército entero mientras tú andas.
     node grupo.cjs    todos los ejércitos, y qué pasa si cambian los supuestos
   Reglas del juego: vida y umbral de un monstruo por nivel, de Path of Building; lo que suben con la rareza, de poe2db (Monster). Congelar pide acumular 2,1 veces el daño de hielo sobre ese umbral, y dura 4 segundos; después, el umbral sube un 500 % durante 14.
   Con daño colateral, cada golpe suelto da también a todos los que haya a metro y medio: es la ayuda del juego. El área que da el árbol agranda todos los radios.
   Supuestos nuestros: quien pelea cuerpo a cuerpo tarda en llegar seis décimas si va a tu paso, y más o menos según el suyo, lo mismo que una bomba de Pirómano en caer; las granadas de la Guardia vaal estallan al segundo y medio, y nadie apunta a propósito a quien más le convenga */
const fs = require('fs'), path = require('path'), D = require('./dps.cjs'), { TROPAS } = require('./tropas.cjs'), { asistencias } = require('./asistencias.cjs'), { TIPOS, recibe } = require('./enemigo.cjs'), { calcula } = require('./ejercito.cjs');
const misc = fs.readFileSync(path.join(__dirname, 'datos/pob/Misc.lua'), 'utf8'), tabla = n => misc.match(new RegExp(`data\\.${n} = \\{([^}]*)\\}`))[1].split(',').map(Number), VIDA = tabla('monsterLifeTable'), UMBRAL = tabla('monsterPoiseThresholdTable');
// Vida y umbral frente a un monstruo normal. mas: los modificadores del mapa y del propio monstruo le dan algo más de vida
const RAREZA = { n: [1, 1], m: [2.48, 1.26], r: [8, 2.25] }, GRUPO = 'nnnnnnnnnmmr', RADIO = 3, MAS = 1.3, SALTO = 3.5, DESDE = 5, ANCHO = .6, HIELO = { escala: 2.1, dura: 4, luego: 14, sube: 6 };
/* Cómo reparte cada tropa sus golpes. id: sus datos, para quien lanza hechizos; fijo: golpes por segundo de quien espera a su recarga. r: radio en metros de lo que estalla; bomba: con Disparo múltiple tira tres, y contamos que dos dan en el mismo.
   paso: velocidad de quien va a golpear; el jugador, sin botas, tiene 37. Sus golpes son sueltos, y con daño colateral alcanzan también a los de al lado.
   otro: probabilidad de lanzar un proyectil más, que da a otro enemigo. salta: a cuántos más alcanza después del primero; tras: lo que le queda al saltar. linea: tira flechas desde cinco metros; con Perforar III atraviesan a todos los que estén a 60 centímetros de su camino, y cada uno se lleva un 20 % menos que el de antes. estalla y parte: radio de la explosión de cada impacto y qué parte del golpe hace. fuerte: solo estalla su golpe con espera, que hace tantas veces lo que uno normal. congela: cuánto más acumula. tarda: segundos hasta el primer golpe */
const esquirla = (([golpe, explota]) => explota.hit / golpe.hit)(D.partes(D.M.RaisedSkeletonFrostMage, 60, 'FrostBoltSkeletonMageMinion')), LLEGA = .6;
const golpea = (paso, x) => ({ golpea: 1, tarda: LLEGA * 37 / paso, ...x }), COLATERAL = 1.5, FORMA = {
  guardia: { fijo: .5, r: 1.8, bomba: 1, tarda: 1.5 }, piromano: { id: 'RaisedSkeletonArsonist', r: 1.6, bomba: 1, tarda: LLEGA }, tirador: { id: 'RaisedSkeletonSniper', linea: 1, salta: 0 }, maraketh: { linea: 1, salta: 0 },
  escarcha: { id: 'RaisedSkeletonFrostMage', salta: 0, estalla: .8, parte: esquirla, congela: 2 }, tormenta: { id: 'RaisedSkeletonStormMage', salta: 2 }, fanatico: { fijo: 1 / 1.4, salta: 0 },
  // El ataque del enjambre es de área, pero los datos no dicen de cuánta: cuenta como un solo golpe
  enjambre: { tarda: LLEGA }, espiritus: golpea(37), sabueso: golpea(37), guerrero: golpea(42), bruto: golpea(42), segador: golpea(42), eterno: golpea(16),
  lobos: golpea(42), acometida: golpea(42), hormiga: golpea(39), picadora: golpea(39), hormigaDomada: golpea(39), saqueador: golpea(39), carronero: golpea(39), avispon: golpea(50), plaga: golpea(50), colmillo: golpea(36), jabali: golpea(36), sangre: golpea(32), terracota: golpea(16), orok: golpea(51),
  // El radio de su golpe de aparecer no está en la ficha: contamos el del daño colateral, metro y medio
  carcelero: golpea(52, { estalla: 1.5, fuerte: 2.5 }), lobazmeri: golpea(36), arma: golpea(37),
  // El oso da además un pisotón cada cinco segundos. Los gorilas, uno cada doce, con un tercio de su daño: su radio lo suponemos
  oso: golpea(37, { estalla: 2.5, parte: .12 }), sargento: golpea(55, { estalla: 2, parte: .3 }),
  // Las tres bombas del Recipiente, y la media del cono de Rayo atronador y la línea de Ola de tormenta
  recipiente: { r: 2.1 }, protector: { r: 2, tarda: LLEGA }
};
// El ejército de una build ya calculado, repartido en golpes: cuántos lo dan, cada cuánto, de cuánto y a quién alcanzan
function atacantes(ejercito, equipo, S = {}) {
  return ejercito.filas.filter(f => f.uds && f.andando).flatMap(f => {
    const s = FORMA[f.t], u = TROPAS[f.t]; if (!s) throw Error(`Falta el área de ${u.es}`);
    const gema = f.sop.find(x => /^Minion Splash/.test(x)), area = Math.sqrt(1 + ((S.A || 0) + (u.comp ? S.Ka || 0 : 0) + (gema === 'Minion Splash II' ? 20 : 0)) / 100), colateral = s.golpea && (gema || equipo.colateral);
    const a = asistencias(f.sop, u, { e: ejercito.enemigo.andando, clases: ejercito.clases }), rc = recibe('andando', ejercito.enemigo.andando, a.propio), t = u.tipos || { fis: 1 }, lleva = n => f.sop.includes(n);
    const gana = {}; for (const x of equipo.extra || []) if (!x.solo) gana[x.como || 'cao'] = (gana[x.como || 'cao'] || 0) + x.n / 100 * (x.base ? t[x.base] || 0 : 1);
    const parte = x => ((t[x] || 0) + (gana[x] || 0) + (a.gana[x] || 0)) * a.por[x] * rc[x], p = u.dps(ejercito.nivelEsbirro), ritmo = s.fijo * f.vuelve || (s.id ? D.dano(D.M[s.id], ejercito.nivelEsbirro).libre.rate : p.ritmo) * (1 + f.velAndando / 100) * a.velMas + (s.id ? 0 : p.ritmoCd), n = Math.round(f.uds * (u.uso || 1)), tres = s.bomba && f.sop.some(x => /^(Multishot|Hyrri)/.test(x)), proy = u.proyectil ? (equipo.proyectiles || []).reduce((q, x) => q + x.n, 0) / 100 : 0, dan = (tres ? 2 : 1) * (s.bomba ? 1 + proy / (tres ? 3 : 1.5) : 1);
    const r = { t: f.t, n, cada: 1 / ritmo, golpe: f.andando / (n * ritmo * dan), hielo: parte('fri') / TIPOS.reduce((q, x) => q + parte(x), 0), congela: s.congela || 1, tarda: s.tarda || 0, r: s.r && s.r * area, tiros: tres ? 3 : 1, otro: proy, estalla: colateral ? COLATERAL * area : s.estalla && s.estalla * area, parte: colateral ? 1 : s.parte,
      linea: s.linea && lleva('Pierce III'), salta: s.salta === undefined ? undefined : s.salta + (lleva('Chain III') || (lleva('Pierce III') && !s.linea) ? 2 : 0), tras: lleva('Chain III') ? .6 : lleva('Pierce III') ? .8 : 1, circulo: lleva('Wildshards II') ? .25 : 0 };
    if (!s.fuerte) return r;
    // Mientras da el fuerte no da de los otros
    const f1 = p.ritmoCd * f.vuelve, uno = ritmo - p.ritmoCd - f1, golpe = f.andando / (n * (uno + s.fuerte * f1));
    return [{ ...r, cada: 1 / uno, golpe, ...(colateral ? {} : { estalla: undefined }) }, { ...r, cada: 1 / f1, golpe: golpe * s.fuerte, parte: 1 }];
  });
}
/* Devuelve la media de muchos grupos: cae, segundos hasta que muere el último; libres, la suma de los segundos en que cada monstruo está vivo y puede moverse; quietos, qué parte de su vida pasan congelados; congela, a cuántos antes de que mueran; raro, en cuántos grupos se congela el raro.
   Con la misma semilla sale siempre lo mismo */
// estalla: { p, parte, r }, la probabilidad de que un monstruo estalle al morir, qué parte de su vida reparte y a cuántos metros llega. orden: { golpe, salvas, cada, empieza }, una tanda que mandas tú y que da a todo el grupo
function contra(tropas, nivel, { grupo = GRUPO, radio = RADIO, mas = MAS, veces = 200, estalla, orden } = {}) {
  let semilla = 12345; const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647, lejos = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), R = { cae: 0, libres: 0, quietos: 0, congela: 0, raro: 0 };
  for (let v = 0; v < veces; v++) {
    const M = [...grupo].map(k => { const g = 2 * Math.PI * azar(), d = radio * Math.sqrt(azar()); return { k, x: d * Math.cos(g), y: d * Math.sin(g), vida: VIDA[nivel - 1] * RAREZA[k][0] * mas, toda: VIDA[nivel - 1] * RAREZA[k][0] * mas, umbral: UMBRAL[nivel - 1] * RAREZA[k][1], lleva: 0, hasta: 0, inmune: 0 }; }), cola = tropas.flatMap(q => Array.from({ length: q.n }, () => ({ q, t: azar() * q.cada + q.tarda })));
    if (orden) for (let i = 0; i < orden.salvas; i++) cola.push({ q: { golpe: orden.golpe, hielo: 0, congela: 1, cada: Infinity, todos: 1 }, t: orden.empieza + i * orden.cada });
    let vivos = M, t = 0;
    const da = (m, q, parte) => { if (m.vida <= 0) return; const golpe = q.golpe * parte; m.vida -= golpe; if (t < m.hasta) return; m.lleva += golpe * q.hielo * q.congela * HIELO.escala / (m.umbral * (t < m.inmune ? HIELO.sube : 1)); if (m.lleva >= 1) { m.lleva = 0; m.hasta = t + HIELO.dura; m.inmune = m.hasta + HIELO.luego; if (m.vida > 0) { R.congela++; if (m.k === 'r' && !m.ya) { m.ya = 1; R.raro++; } } } };
    while (vivos.length) {
      const e = cola.reduce((a, b) => b.t < a.t ? b : a), { q } = e, pasa = e.t - t; for (const m of vivos) { const quieto = Math.max(0, Math.min(e.t, m.hasta) - t); R.quietos += quieto; R.libres += pasa - quieto; } t = e.t; e.t += q.cada;
      const o = vivos[Math.floor(azar() * vivos.length)], impacta = (m, parte) => { da(m, q, parte); if (q.estalla) for (const w of vivos) if (w !== m && lejos(w, m) <= q.estalla) da(w, q, parte * q.parte); };
      if (q.todos) for (const m of vivos) da(m, q, 1);
      else if (q.r) for (let i = 0, tiros = q.tiros + (q.otro && azar() < q.otro ? 1 : 0); i < tiros; i++) { const g = 2 * Math.PI * azar(), c = i ? { x: o.x + 1.6 * Math.cos(g), y: o.y + 1.6 * Math.sin(g) } : o; for (const m of vivos) if (lejos(m, c) <= q.r) da(m, q, 1); }
      else if (q.linea) { // Desde un sitio al azar alrededor del grupo, hacia su presa: la flecha da a todos los que hay en el camino, por orden
        const g = 2 * Math.PI * azar(), P = { x: DESDE * Math.cos(g), y: DESDE * Math.sin(g) }, l = lejos(o, P), u = { x: (o.x - P.x) / l, y: (o.y - P.y) / l }; let queda = 1;
        for (const { m } of vivos.map(m => ({ m, s: (m.x - P.x) * u.x + (m.y - P.y) * u.y, d: Math.abs((m.x - P.x) * u.y - (m.y - P.y) * u.x) })).filter(z => z.s > 0 && z.d <= ANCHO).sort((a, b) => a.s - b.s)) { impacta(m, queda); queda *= q.tras; } }
      else { const ya = new Set([o]); let u = o; impacta(o, 1); for (let i = 0; i < (q.salta || 0); i++) { const s = vivos.filter(m => !ya.has(m) && lejos(m, u) <= SALTO).sort((a, b) => lejos(a, u) - lejos(b, u))[0]; if (!s) break; ya.add(s); u = s; impacta(s, q.tras); }
        if (q.otro && vivos.length > 1 && azar() < q.otro) { const s = vivos.filter(m => m !== o); impacta(s[Math.floor(azar() * s.length)], 1); }
        // Ocho proyectiles más, uno de cada cuatro lanzamientos: contamos que da la mitad
        if (q.circulo && azar() < q.circulo) for (let i = 0; i < 4; i++) impacta(vivos[Math.floor(azar() * vivos.length)], 1); }
      // El que muere puede estallar, y si con eso cae otro, también
      if (estalla) for (let cae = vivos.filter(m => m.vida <= 0 && !m.fuera); cae.length; cae = vivos.filter(m => m.vida <= 0 && !m.fuera)) for (const m of cae) { m.fuera = 1; if (azar() < estalla.p) for (const w of vivos) if (w.vida > 0 && lejos(w, m) <= estalla.r) w.vida -= m.toda * estalla.parte; }
      vivos = vivos.filter(m => m.vida > 0);
    }
    R.cae += t;
  }
  return { cae: R.cae / veces, libres: R.libres / veces, quietos: R.quietos / (R.quietos + R.libres), congela: R.congela / veces, raro: R.raro / veces / [...grupo].filter(k => k === 'r').length };
}
// Los monstruos con los que se mide cada etapa: los de los primeros mapas y los de los altos. b: su plan; S: lo que da su árbol en cada etapa; cambia: qué se toca del equipo
const NIVEL = { mapas: 70, final: 80 }, mide = (b, S, cambia = q => q, op) => Object.fromEntries(Object.entries(NIVEL).map(([e, n]) => { const q = cambia(b.equipo[e]), x = calcula(q, S[e], b.perfil); return [e, { andando: x.andando, jefe: x.jefe, ...contra(atacantes(x, q, S[e]), n, op) }]; }));
/* Una build ya evaluada contra los grupos. Quien pega cuerpo a cuerpo tiene dos maneras de dar también a los de al lado. De cada una, en %: tiempo, cuánto menos les queda para pegarte; andando y jefe, cuánto daño pierdes contra uno solo.
   gema: Daño colateral de esbirros II en una tropa, en el sitio de la asistencia que menos se note. Se queda la tropa que más tiempo les quita para lo que cuesta. cinto: el cinturón que lo da a todos, en el sitio de la eficiencia de reserva; lo que cuesta, con el ejército terminado.
   De las dos, solo si les quita al menos un 5 % y tres puntos más de lo que cuesta. mapas, final y libres, lo que les queda entre las dos etapas, cuentan con la gema puesta. cambia: el equipo con ella */
const GEMA = 'Minion Splash II', compensa = x => x && x.tiempo >= 5 && x.tiempo - x.andando >= 3, entre = (r, k) => Math.sqrt(r.mapas[k] * r.final[k]);
function frenteAGrupos(ev, b) {
  const base = mide(b, ev.S), baja = r => Object.fromEntries([['tiempo', 'libres'], ['andando', 'andando'], ['jefe', 'jefe']].map(([k, de]) => [k, (1 - entre(r, de) / entre(base, de)) * 100])), pega = (cambia, k) => Math.sqrt(['mapas', 'final'].reduce((p, e) => p * calcula(cambia(b.equipo[e]), ev.S[e], b.perfil)[k], 1));
  const pon = (t, x) => q => ({ ...q, plan: q.plan.map(g => g.t === t ? { ...g, sop: g.sop.map(y => y === x ? GEMA : y) } : g) }), { mapas: { plan }, final } = b.equipo;
  const pruebas = plan.filter(g => (FORMA[g.t] || {}).golpea && (g.sop || []).length > 1).map(g => { const l = g.sop.filter(x => (final.plan.find(y => y.t === g.t) || { sop: [] }).sop.includes(x)).map(x => [x, pega(pon(g.t, x), 'andando')]).sort((a, z) => z[1] - a[1]); if (!l.length) return null; const cambia = pon(g.t, l[0][0]), r = mide(b, ev.S, cambia); return { t: g.t, quita: l[0][0], cambia, r, ...baja(r) }; }).filter(compensa);
  const gema = pruebas.sort((a, z) => z.tiempo - z.andando - a.tiempo + a.andando)[0] || null, con = mide(b, ev.S, q => ({ ...q, colateral: 1, efi: (q.efi || []).filter(x => x.de !== 'cinturón') })), cuesta = k => (1 - con.final[k] / base.final[k]) * 100, cinto = { tiempo: baja(con).tiempo, andando: cuesta('andando'), jefe: cuesta('jefe') }, r = gema ? gema.r : base;
  return { ...r, libres: entre(r, 'libres'), gema, cinto: compensa(cinto) ? cinto : null, cambia: gema ? gema.cambia : q => q };
}
// Cuánto menos tiempo les deja otro plan que el de la guía, en %
const menosTiempo = (ev, b, otro) => (1 - entre(mide(otro, ev.S), 'libres') / entre(mide(b, ev.S), 'libres')) * 100;
module.exports = { FORMA, NIVEL, GRUPO, VIDA, UMBRAL, RAREZA, MAS, HIELO, atacantes, contra, mide, frenteAGrupos, menosTiempo };
if (require.main === module) {
  const { evalua } = require('./evalua.cjs'), { builds } = require('./plan-calculo.cjs'), L = Object.keys(builds).map(id => ({ id, ev: evalua(id) })).filter(b => b.ev.base).map(b => ({ ...b, g: frenteAGrupos(b.ev, builds[b.id]) })), n1 = x => x.toFixed(1).padStart(5), CASOS = [['como lo contamos', {}], ['un grupo más junto', { radio: 2 }], ['un grupo más suelto', { radio: 5 }], ['veinte monstruos', { grupo: 'n'.repeat(16) + 'mmmr' }], ['tres raros', { grupo: 'nnnnnnmmmrrr' }], ['el doble de vida', { mas: 2 * MAS }]];
  for (const [n, op] of CASOS) { console.log('\n' + n); for (const [id, r] of L.map(b => [b.id, mide(builds[b.id], b.ev.S, b.g.cambia, op)]).sort((a, b) => a[1].mapas.libres * a[1].final.libres - b[1].mapas.libres * b[1].final.libres)) console.log(`  ${id.padEnd(22)} ${Object.entries(r).map(([e, x]) => `${e}: cae en ${x.cae.toFixed(2)} s, libres ${n1(x.libres)}, quietos ${Math.round(100 * x.quietos)} %, congela ${n1(x.congela)}`).join(' · ')}`); }
  const uno = x => x ? `les quita un ${x.tiempo.toFixed(0)} % de tiempo, por un ${x.andando.toFixed(0)} % andando y un ${x.jefe.toFixed(0)} % contra jefes` : 'nada'; console.log('\nDaño colateral'); for (const { id, g } of L) console.log(`  ${id.padEnd(22)} gema: ${g.gema ? `en ${TROPAS[g.gema.t].es}, por ${g.gema.quita}, ` : ''}${uno(g.gema)} · cinturón: ${uno(g.cinto)}`);
}
