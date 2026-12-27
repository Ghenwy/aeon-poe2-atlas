/* Con cuánto dinero. El mismo ejército con tres bolsas: 30 exaltados por la build entera, para empezar los mapas; con rareza puesta, para farmear, y con 20 divinos, 60 orbes de caos y 100 exaltados.
   Aquí se dice qué da cada pieza, con su tirada media. Lo que cuesta sale de precios.json: cuando cambian los precios, el reparto se rehace solo. Las piezas raras no tienen precio publicado: van aparte, y se dice.
   Las listas valen para quien lleva mazo, cetro y Huesos de Ullr. Lo propio de una clase va aparte. Por ahora, la Bruja y el Druida */
const { E, MALICIA, mezcla, quita, conChober } = require('./equipo.cjs'), { calcula, prepara, tot } = require('./ejercito.cjs'), { CUARTA } = require('./subida.cjs'), { atacantes, contra, NIVEL } = require('./grupo.cjs'), { NO_ES_OBJETO, conVial } = require('./lista-equipo.cjs'), O = require('./objetos.cjs');
const P = O.PRECIOS.objetos, ex = en => { if (!P[en]) throw Error(`${en} no tiene precio: ejecuta node precios.cjs`); return P[en].ex; }, junta = l => l.reduce((s, en) => s + ex(en), 0), { ex: E1, div: D1, caos: C1 } = P.Trenchtimbre;
// En exaltados. Las dos las puso Ghenwy el 27-12-2026
const BOLSA = { inicio: 30, cara: 20 * E1 / D1 + 60 * E1 / C1 + 100 };
const suma = (q, de, x) => mezcla(q, Object.fromEntries(Object.entries(x).map(([k, n]) => [k, [{ de, ...(typeof n === 'object' ? n : { n }) }]]))), nota = r => Math.sqrt(r.andando * r.jefe), daño = (q, p, S) => prepara({ ...q, fino: 1 }, p.perfil)(S);
// Un grupo de mapa, con la gema de daño colateral puesta en quien la agradece, como en la medida de la guía
const grupo = (b, p, e, q) => { const c = b.ev.grupos.cambia(q), { cae, libres } = contra(atacantes(calcula(c, b.ev.S[e], p.perfil), c, b.ev.S[e]), NIVEL[e]); return { cae, libres }; };

/* ---------- 30 exaltados ----------
   Lo que se compra al llegar a mapas: de cada hueco una cosa, o ninguna. El cetro es el raro con el que acabas la campaña; en los demás huecos, raras con resistencias. Todavía sin unción ni cuarta ascendencia, que pide una prueba de nivel 75.
   Quedan fuera Vis Mortis, que deja a tus esbirros con la mitad de vida, y un segundo Anillo del agarre eterno: los enemigos también ganan con él */
const BARATAS = [
  [['Mano principal', 'Trenchtimbre', { nivel: 1 }]], [['Casco', 'Leer Cast', { inc: 50 }]], [['Armadura', 'Enfolding Dawn', { espiritu: 100 }], ['Armadura', 'Cloak of Defiance', { ofrenda: 25 }]],
  [['Amuleto', 'Bonemeld', { nivel: 1 }], ['Amuleto', 'Fixation of Yix', { vel: 15 }]], [['Anillo', 'Evergrasping Ring', { extra: 20 }]], [['Botas', 'Bones of Ullr', { efi: { n: 22, solo: 'muertos' } }]],
  [['Engarce del cetro', 'Snake Idol', { vel: { n: 10, solo: 'ataque' } }], ['Engarce del cetro', 'Owl Idol', { vel: { n: 10, solo: 'hechizo' } }], ['Engarce del cetro', 'Cat Idol', { crit: 14 }], ['Engarce del cetro', 'Wolf Idol', { danoCrit: 20 }]]
], SE_NOTA = .02;
/* Lo que solo cobra el Chamán: un hueco de vial vacío, y el efecto chamánico de runas e ídolos. A la Runa de la floración le quedan unos 15 de Espíritu en los primeros mapas.
   sueltas: lo que hace falta y no se compra, porque vale cualquiera. sin: cómo queda el ejército si no lo lleva */
const DEL_CHAMAN = {
  baratas: [[['Engarce del mazo', 'Rune of Liberation', { espiritu: 40 }]], [['Engarce de la armadura', 'Rune of the Blossom', { espiritu: 15, efi: 5 }]]], delCetro: [['Engarce del cetro', 'Idol of the Sycophant', { extra: 20 }]],
  sueltas: [{ h: 'Segundo set de armas', es: 'Un talismán cualquiera', t: 'Con él saltas con Acometida', sin: q => ({ ...q, plan: q.plan.filter(g => g.t !== 'acometida'), enemigo: { ...q.enemigo, jefe: { ...q.enemigo.jefe, señal: 0 } } }) }, { h: 'Cualquiera', es: 'Cinturón con tres huecos de vial', t: 'Déjalos vacíos', sin: q => conVial(q, 3) }]
}, DE_CLASE = { Druid: DEL_CHAMAN };
// Quien levanta zombis lleva siempre las dos piezas que los hacen posibles
const DE_ZOMBIS = [['Segundo set de armas', 'Hand of Weeping Black', 'Con ella levantas los zombis'], ['Cinturón', 'Umbilicus Immortalis', 'Con él, los zombis no pueden morir']];
const combina = l => l.reduce((r, hueco) => r.flatMap(x => [x, ...hueco.map(p => [...x, p])]), [[]]);
// Lo que da la cuarta ascendencia, que pide una prueba de nivel 75
const TARDE = [CUARTA.de, 'Manantial furioso'];
const loPropio = q => Object.fromEntries(Object.entries(q).map(([k, l]) => [k, Array.isArray(l) && k !== 'plan' ? l.filter(x => NO_ES_OBJETO.test(x.de) && !TARDE.includes(x.de)) : l]));
const CETRO = Object.fromEntries(Object.entries(E.muertos.campana).filter(([, l]) => Array.isArray(l)).map(([k, l]) => [k, l.filter(x => x.de === 'cetro')]));
/* El ejército de mapas de quien acaba de llegar, con el cetro de campaña. Fuera de esta bolsa quedan la Runa de liderazgo, que electrocuta a quien no lleva magos, y el Ídolo de Maxarius, que abre un hueco de vial */
const recien = q => { const r = mezcla(loPropio(q), CETRO), { siempre } = q.enemigo || {}; if (siempre && siempre.choque) r.enemigo = { ...q.enemigo, siempre: { ...siempre, choque: 0 } }; return q.viales === undefined ? r : conVial(r, 1); };
function inicio(b, p) {
  const { S, etapa } = b.ev, q0 = recien(p.equipo.mapas), fijas = q0.plan.some(g => g.t === 'eterno') ? DE_ZOMBIS : [], yaVan = junta(fijas.map(x => x[1])), { baratas = [], delCetro = [], sueltas = [] } = DE_CLASE[p.clase] || {}, listas = [...BARATAS.slice(0, -1), [...BARATAS.at(-1), ...delCetro], ...baratas];
  const con = l => l.reduce((q, [, en, x]) => suma(q, en, x), q0), cuanto = l => nota(daño(con(l), p, S.mapas)), cuesta = l => yaVan + junta(l.map(x => x[1])), sin = (l, x) => l.filter(y => y !== x);
  let l = combina(listas).filter(l => cuesta(l) <= BOLSA.inicio).map(l => [l, cuanto(l)]).sort((a, z) => z[1] - a[1])[0][0]; l = l.filter(x => 1 - cuanto(sin(l, x)) / cuanto(l) >= SE_NOTA);
  const q = con(l), r = daño(q, p, S.mapas);
  return { ex: cuesta(l), andando: r.andando, jefe: r.jefe, parte: nota(r) / nota(daño(p.equipo.mapas, p, etapa.mapas)), ...grupo(b, p, 'mapas', q),
    piezas: [...[...l.map(x => ({ h: x[0], en: x[1], ex: ex(x[1]), pierde: (1 - cuanto(sin(l, x)) / nota(r)) * 100 })), ...sueltas.map(({ sin, ...x }) => ({ ...x, pierde: (1 - nota(daño(sin(q), p, S.mapas)) / nota(r)) * 100 }))].sort((a, z) => z.pierde - a.pierde), ...fijas.map(([h, en, t]) => ({ h, en, t, ex: ex(en) }))] };
}

/* ---------- Para farmear ----------
   La rareza media de lo mejor que puede traer una pieza desde nivel de objeto 47: un 17,5 % de prefijo, solo en casco, amuleto y anillos, y un 16,5 % de sufijo. Aurseize trae de 40 a 50. En casco y amuleto caben los dos sin quitar los niveles de esbirros.
   Cada paso suma al anterior y dice qué pieza del ejército final deja en casa */
const PREFIJO = 17.5, SUFIJO = 16.5, PASOS = [
  ['Nada de rareza', '', 0], ['Guantes, casco y amuleto', 'Los guantes, Aurseize. En los otros dos, los dos modificadores de rareza.', 45 + 2 * (PREFIJO + SUFIJO), 'guantes'], ['Y un anillo', 'En el sitio del raro del Génesis.', PREFIJO + SUFIJO, 'anillo'],
  ['Y el otro anillo', 'En el sitio del Agarre eterno.', PREFIJO + SUFIJO, 'Evergrasping Ring'], ['Y las botas', 'Unas rápidas, en el sitio de los Huesos de Ullr.', SUFIJO, 'Huesos de Ullr']
];
function farmeo(b, p) {
  let rareza = 0, q = p.equipo.final; const S = b.ev.etapa.final, ref = nota(daño(q, p, S));
  return PASOS.map(([t, d, n, sin]) => { rareza += n; q = quita(q, [sin]); return { t, d, rareza: Math.round(rareza), queda: nota(daño(q, p, S)) / ref, ...grupo(b, p, 'final', q) }; });
}

/* ---------- La cara ----------
   Lo que se le suma al ejército final de la guía. d: dónde va y para qué. en: lo que se compra hecho; sin él, es una rara o algo que se hace, y no hay precio publicado. si: a qué ejército le vale. corre: no da daño, da paso.
   Los lujos de la guía entran aquí, a competir con lo demás. De lo que tiene precio se queda lo que más sube por cada orbe, mientras quepa */
const crudo = (q, de) => ({ ...q, vel: (q.vel || []).filter(x => x.de !== de) }), hyrri = q => ({ ...q, plan: q.plan.map(g => g.t === 'guardia' && g.n === 'resto' ? { ...g, sop: g.sop.map(x => x === 'Multishot II' ? "Hyrri's Draw" : x) } : g) });
const CABEN = 170; // de Inteligencia, en un equipo con las mejores tiradas: ver conChober, en equipo.cjs
const CARAS = [
  { es: 'Cetro de augurio raro', d: 'Con crítico y daño crítico, en lugar del traqueteante.', si: (b, p) => (p.o.variantes || {}).augurio, pon: q => mezcla(crudo({ ...q, enemigo: { ...q.enemigo, siempre: { ...(q.enemigo || {}).siempre, critico: MALICIA.final } }, plan: q.plan.filter(g => g.t !== 'guerrero') }, 'cetro'), { crit: [{ de: 'cetro', n: 36 }], danoCrit: [{ de: 'cetro', n: 37 }] }) },
  { es: 'Otro anillo del Génesis', d: 'Con crítico, daño crítico y recarga de esbirros, en lugar del de velocidad.', pon: q => mezcla(quita(q, ['anillo']), { inc: [{ de: 'anillo', n: 30 }], crit: [{ de: 'anillo', n: 48 }], danoCrit: [{ de: 'anillo', n: 33 }], recarga: [{ de: 'anillo', n: 25 }] }) },
  { es: 'Levantar zombi, a nivel 21', d: 'Se consigue corrompiendo la gema.', si: (b, p) => p.equipo.final.plan.some(g => g.t === 'eterno'), pon: q => ({ ...q, plan: q.plan.map(g => g.t === 'eterno' ? { ...g, sube: 1 } : g) }) },
  { es: 'Vincular espectro, a nivel 21', d: 'Se consigue corrompiendo la gema.', si: (b, p) => p.clase === 'Druid', pon: q => ({ ...q, plan: q.plan.map(g => g.n === 'resto' ? { ...g, sube: 1 } : g) }) },
  { es: 'Cinturón del Génesis con tres huecos de vial', d: 'También con +2 a esbirros. En lugar del de dos.', si: (b, p) => p.equipo.final.viales !== undefined, pon: q => conVial(q, -1) },
  { es: 'Chober Chaber y Dedos de árbol', d: 'A una mano, en lugar del Timbre de trinchera.', en: ['Chober Chaber', 'Treefingers'], si: b => b.conChober && b.conChober <= CABEN, pon: conChober },
  { es: 'Runa protectora de guardaespaldas', d: 'En el sitio de un Ídolo del primate. Da Fervor a tu tropa.', en: ['Warding Rune of Bodyguards'], si: b => b.ev.fervor >= 1, pon: q => suma(q, 'Fervor', { vel: 20, inc: -40 }) },
  { es: 'Tensión de Hyrri', d: 'En tus Guardias vaal, en lugar de Disparo múltiple II.', en: ["Hyrri's Draw"], si: b => b.ev.hyrri >= 1, pon: hyrri },
  { es: 'Ídolo de Ralakesh', d: 'En el casco.', en: ['Idol of Ralakesh'], pon: q => suma(q, 'Ídolo de Ralakesh', { efi: 8 }) }
], CORRE = { es: 'Mirada de Amanamu', en: ["Amanamu's Gaze"], corre: 1 };
function cara(b, p) {
  const S = b.ev.etapa.final, mide = q => daño(q, p, S), base = quita(p.equipo.final, ['Ídolo de Ralakesh']), ref = mide(p.equipo.final), partida = b.lista.final.filas.filter(f => f.precio && !CARAS.some(x => x.en && x.en.includes(f.en)) && f.en !== CORRE.en[0]), de0 = partida.reduce((s, f) => s + ex(f.en) * (f.n || 1), 0);
  const sube = (q, x) => nota(mide(x.pon(q))) / nota(mide(q)), valen = [...CARAS, CORRE].filter(x => (!x.si || x.si(b, p)) && (x.en || sube(base, x) > 1.005)).map(x => ({ ...x, ex: x.en ? junta(x.en) : 0 }));
  // Primero, las que no tienen precio. Después se eligen las otras, dejando sitio a la que hace correr
  let q = valen.filter(x => !x.en).reduce((q, x) => x.pon(q), base), queda = BOLSA.cara - de0 - valen.find(x => x.corre).ex, faltan = valen.filter(x => x.en && !x.corre); const van = valen.filter(x => !x.en || x.corre);
  while (faltan.length) { const [x] = faltan.map(x => [x, Math.log(sube(q, x)) / x.ex]).sort((a, z) => z[1] - a[1])[0]; faltan = faltan.filter(y => y !== x); if (x.ex <= queda && sube(q, x) > 1.005) { van.push(x); q = x.pon(q); queda -= x.ex; } }
  // En la tabla, de lo más barato a lo más caro, y lo que no tiene precio al final: lo que gana cada una sobre la anterior
  let r = base; const pasos = van.sort((a, z) => !a.en - !z.en || a.ex - z.ex).map(x => { if (x.corre) return { es: x.es, d: `En las botas. No da daño: corres un ${Math.min(40, Math.floor(calcula(r, S, p.perfil).espiritu / 15))} % más.`, ex: x.ex }; const gana = (sube(r, x) - 1) * 100; r = x.pon(r); return { es: x.es, d: x.d, ex: x.ex, gana }; });
  const f = mide(r); return { bolsa: BOLSA.cara, partida: partida.map(f => ({ es: f.es, n: f.n || 1 })), de0, ex: de0 + pasos.reduce((s, x) => s + x.ex, 0), pasos, andando: f.andando, jefe: f.jefe, veces: nota(f) / nota(ref), ...grupo(b, p, 'final', r) };
}
module.exports = { BOLSA, recien, enDivinos: x => O.enMoneda(x * D1 / E1), presupuesto: (b, p) => ({ inicio: inicio(b, p), farmeo: farmeo(b, p), cara: cara(b, p) }) };
