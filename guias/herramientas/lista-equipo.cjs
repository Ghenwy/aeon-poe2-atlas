// La lista de la compra de cada ejército: qué objeto buscar en cada etapa, en orden de lo que más daño quita no llevarlo, y lo que el filtro de su clase tiene que señalar.
// Junta dos cosas que ya existían: las piezas de su guía (textos/ y contenido.cjs) y el equipo de referencia con el que se calcula su daño (equipo.cjs y clases/). Si no llevan los mismos objetos, falla.
const { TRAMOS, mezcla, quita } = require('./equipo.cjs'), O = require('./objetos.cjs');

// nivel: el del personaje en que se mide la etapa. a: hasta cuál llega. suelto: nivel de objeto que se supone a una pieza que el equipo de referencia no cuenta todavía
const ETAPA = { campana: { nivel: 45, a: 64, suelto: 30 }, mapas: { nivel: 65, a: 84, suelto: 65 }, final: { nivel: 90, a: 100, suelto: 82 } }, ETAPAS = Object.keys(ETAPA);

/* De qué objeto sale cada cosa del equipo de referencia. Un nombre nuevo en equipo.cjs o en clases/ tiene que entrar aquí o en NO_ES_OBJETO */
const RARO = { cetro: 'Offhand1', 'Cetro temporal': 'Offhand1', casco: 'Helm1', cuerpo: 'BodyArmour1', amuleto: 'Amulet1', cinturón: 'Belt1', anillo: 'Ring2', 'anillo de crítico': 'Ring1', 'Tributo a Utula': 'BodyArmour1', talismán: 'Weapon2', guantes: 'Gloves1' };
const UNICO = { Trenchtimbre: 'Trenchtimbre', 'Chober Chaber': 'Chober Chaber', 'Equilibrio de Mórrigan': 'Marohi Erqi', 'Mira cómo lo hago': 'Chober Chaber', 'Amanecer envolvente': 'Enfolding Dawn', 'Huesos de Ullr': 'Bones of Ullr', 'Evergrasping Ring': 'Evergrasping Ring', 'Efigie de Sylvan': "Sylvan's Effigy", 'Efigie de Sylvan, al señalado': "Sylvan's Effigy", 'Mano de lágrimas negras': 'Hand of Weeping Black', 'Umbilicus Immortalis': 'Umbilicus Immortalis' };
const ENGARCE = { 'Runa de la floración': 'Rune of the Blossom', 'Runa de liderazgo': 'Greater Rune of Leadership', 'Runas de liderazgo': 'Greater Rune of Leadership', ídolo: 'Primate Idol', ídolos: 'Primate Idol', 'Ídolo del primate': 'Primate Idol', 'Ídolo de Ralakesh': 'Idol of Ralakesh', 'Ídolo del adulador': 'Idol of the Sycophant', 'Ídolo del adulador, compañeros': 'Idol of the Sycophant', 'Majestad grabada, al señalado': 'Carved Majesty', 'Runa de renombre': 'Rune of Renown' };
const NO_ES_OBJETO = /^(gema a nivel|misiones|Ofrenda de|ascendencia|Voluntad de|Poder profano|Filacteria|Manantial|Flujo sagrado|nodos? del|Relación de|Idolatría|Sintonía|tercer anillo|Gemas implantadas|Taumaturgia avanzada)/;
// Dónde va cada engarce y, si se puede llevar más de uno, qué da cada copia
const DONDE = { 'Rune of the Blossom': ['BodyArmour1'], 'Greater Rune of Leadership': ['Weapon1', 'extra', 10], 'Primate Idol': ['Offhand1', 'inc', 40], 'Idol of Ralakesh': ['Helm1'], 'Idol of the Sycophant': ['Offhand1'], 'Carved Majesty': ['Gloves1'], 'Rune of Renown': ['Gloves1'] };
// Lo que hace cada engarce que no está en la comparación de evalua.cjs. VIAL: abren un hueco de vial, que el Chamán deja vacío y cobra en Espíritu
const EFECTO = { 'Rune of Renown': 'un 50 % más de gloria: tu estandarte se carga antes', 'Rune of the Blossom': '+50 de Espíritu, menos uno por cada dos niveles tuyos', 'Rune of Liberation': 'un hueco de vial más', 'Idol of Maxarius': 'un hueco de vial más', "Amanamu's Gaze": '1 % de velocidad de movimiento por cada 15 de Espíritu, hasta un 40 %', 'Primate Idol': '40 % de daño de aliados', 'Idol of the Sycophant': '20 % del daño como un elemento al azar. Te quita 20 % de resistencias elementales' }, VIAL = ['Rune of Liberation', 'Idol of Maxarius'], POR_VIAL = 40;
// La base que da Malicia: sin ella, el enemigo no acumula debilidad crítica
const CON_MALICIA = 'Omen Sceptre';
// Los guerreros esqueleto que da la base de un Cetro traqueteante: los dos que regala, o la tropa entera de quien los lleva. No salen de una gema
const DEL_CETRO = g => g.t === 'guerrero' && !g.pagados;
// La tropa que regala un objeto: sin él, tampoco está. Una pieza rara lo dice en su ficha, con da
const REGALA = { 'Hand of Weeping Black': 'eterno', "Sylvan's Effigy": 'lobazmeri', 'Forgotten Warden': 'recipiente' };
// El que reparte las llamas del Monje mientras no hay Remanentes altruistas: sin él, se las queda todas
const REPARTE = 'The Hollow Mask';
// Huecos de la comparación de evalua.cjs. Una alternativa entra si el ejército no pierde más que esto
const HUECO = { 'Mano principal': 'Weapon1', Casco: 'Helm1', Armadura: 'BodyArmour1', Amuleto: 'Amulet1', Anillo: 'Ring1', Cinturón: 'Belt1', Botas: 'Boots1' }, CASI_IGUAL = -6;

const etiquetas = q => Object.entries(q).flatMap(([k, l]) => Array.isArray(l) && k !== 'plan' ? l.map(x => ({ k, ...x })) : []), de = (t, en) => Object.keys(t).filter(k => t[k] === en), enEtapa = (l, e) => Array.isArray(l) ? l : (l || {})[e] || [];
/* Desde qué nivel se lleva una pieza: el que dice la guía, el que pide el objeto o, si sale del Árbol del Génesis, el de los mapas, que es donde están las fisuras */
const esGenesis = o => !!o.base && / Wombgift$/.test(o.base[0]), esCetro = o => /^Cetro/.test(o.es), pide = o => Math.max(o.desde || 1, o.u ? O.unico(o.u).nivel : 1, esGenesis(o) ? 65 : 1, o.base && O.BASES[o.base[0]] ? O.BASES[o.base[0]].nivel : 1);
/* ¿Trae un modificador con la etiqueta de esbirros? Es lo que cuenta la Afinidad de liderazgo de la Exigencia del Soberano pálido. Entre las raras, el cetro, el casco y el amuleto, por los niveles, y lo del Árbol del Génesis.
   Los Huesos de Ullr, la eficiencia de reserva de esbirros y lo que dice «aliados en tu presencia» no la llevan */
const deEsbirros = o => o.u ? O.unico(o.u).esbirros : /^(Helm1|Amulet1)$/.test(o.inv) || esCetro(o) || esGenesis(o);
// La pieza que toca a un nivel. Antes de que caiga la base de un cetro sirve cualquier otro
const toca = (o, nivel) => nivel >= pide(o) ? o : o.antes ? (nivel >= pide(o.antes) ? o.antes : null) : esCetro(o) ? { ...o, es: 'Cetro raro', base: undefined } : null;
// Un nombre que valga para todas las etapas: «Raro con +2 a esbirros» es un casco raro, y los niveles los dice su etapa
const nombra = (o, h) => o.u ? o.es : /^Rar/.test(o.es) ? `${h} ${o.es[0].toLowerCase()}${o.es.slice(1)}`.replace(/ con \+\d a (esbirros( y Espíritu)?|cuerpo a cuerpo)$/, '') : o.es.replace(/^Cualquiera/, h);
// De qué tipo de pieza son sus modificadores. mods: el Caballero lleva el cetro en la mano principal. Un escudo no trae ninguno de esbirros, y un anillo o un cinturón, solo si son del Génesis
const deQue = (o, inv) => o.mods || ((inv === 'Offhand1' && !esCetro(o)) || (/^(Ring|Belt)/.test(inv) && !esGenesis(o)) ? null : inv), claves = q => q ? O.claves(q) : [];
const conVial = (q, n) => ({ ...q, viales: q.viales - n, espiritu: q.espiritu.map(x => x.de === 'Flujo sagrado' ? { ...x, n: x.n - POR_VIAL * n } : x) });

/* b: una build ya montada por genera-web.cjs. Devuelve por etapa { filas, luego, resto, faltan, total }.
   filas, de más a menos daño: { h: hueco, inv, clase: 'unico' | 'raro' | 'normal' | 'engarce' | 'joya', es, en, base, bases, nivel, nivelVenta, precio, busca: [{ t, o }], efecto, n: copias, pierde: % del daño que falta sin ella, clave: por qué hace falta si no se ve en el daño, lujo: cara para lo que da, otras, t: el texto de la guía }
   luego: lo que se cambia dentro de la misma etapa. resto: huecos sin nada concreto que buscar. faltan: atributos que tiene que poner el equipo */
function lista(b) {
  const { ev, t, equipo } = b, hay = !!ev.base, piezas = t.equipo.filter(o => o.inv), nota = Object.fromEntries(ETAPAS.map(e => [e, hay ? ev.notaEn(e, equipo[e]) : 0])), usa = etiquetas(equipo.final);
  const pierde = (e, sin, con = nota[e]) => hay ? Math.max(0, Math.round((1 - ev.notaEn(e, sin) / con) * 100)) : undefined;
  return Object.fromEntries(ETAPAS.map(e => {
    const q = equipo[e], { nivel, a, suelto } = ETAPA[e], aporta = hay ? etiquetas(q) : [], conEngarce = new Set(aporta.map(x => ENGARCE[x.de]).filter(Boolean).map(x => DONDE[x][0])), filas = [], resto = [], puestas = piezas.map(o => ({ o: toca(o, nivel), h: o.h, inv: o.inv })).filter(x => x.o), en = i => puestas.find(p => p.inv === i);
    const luego = piezas.filter(o => pide(o) > nivel && pide(o) <= a).map(o => ({ h: o.h, inv: o.inv, nivel: pide(o), es: nombra(o, o.h), ...(o.u ? { en: o.u } : {}) }));
    // Lo que cuenta el cálculo tiene que ser lo que recomienda la guía en esa etapa
    for (const x of aporta) { if (NO_ES_OBJETO.test(x.de) || ENGARCE[x.de]) continue; const u = UNICO[x.de], p = u ? puestas.find(p => p.o.u === u) : puestas.find(p => p.inv === RARO[x.de] && !p.o.u); if (!u && !RARO[x.de]) throw Error(`${b.id}: no sé qué objeto es «${x.de}»`); if (!p) throw Error(`${b.id}, ${e}: el cálculo lleva «${x.de}» y la guía no lo recomienda en esa etapa`); }
    for (const o of piezas) if (!en(o.inv) && !luego.some(x => x.inv === o.inv)) resto.push(o.h);
    for (const { o, h, inv } of puestas) {
      const q0 = deQue(o, inv), suyas = o.u ? de(UNICO, o.u) : Object.keys(RARO).filter(k => RARO[k] === inv), mias = aporta.filter(x => suyas.includes(x.de)), alFinal = hay ? usa.filter(x => suyas.includes(x.de)) : [], regala = o.u ? REGALA[o.u] : o.da;
      const fila = { h, inv, clase: o.u ? 'unico' : o.normal ? 'normal' : 'raro', es: nombra(o, h), t: o.t, clave: o.clave };
      if (o.u) { const { en, base, baseEs, nivel, nivelVenta, precio } = O.unico(o.u); Object.assign(fila, { en, base: { en: base, es: baseEs }, nivel, nivelVenta, precio }); } else if (o.base) fila.bases = o.base.map(en => ({ en, es: O.nombre(en) }));
      // Lo que el equipo de referencia no cuenta todavía en esta etapa: de un único, lo que trae siempre; de una rara, lo que ya puede traer de lo que buscarás al final
      const sueltas = mias.length ? [] : o.u ? alFinal : claves(q0).filter(k => !hay || alFinal.some(x => x.k === k)).map(k => O.mejor(q0, k, suelto)).filter(Boolean), suma = {}; for (const x of sueltas) (suma[x.k] ||= []).push(o.u ? x : { de: 'suelta', n: x.a });
      fila.busca = o.u ? [] : mias.length ? claves(q0).map(k => { const x = mias.find(x => x.k === k); return x ? O.pideCifra(q0, k, x.n) : null; }).filter(Boolean) : sueltas;
      if (mias.length || sueltas.length || regala || o.viales || o.u === REPARTE) {
        let sin = quita(q, mias.map(x => x.de)); if (inv === 'Offhand1') sin = { ...mezcla(sin, { espiritu: [{ de: 'cetro sin mejoras', n: 100 }] }), plan: sin.plan.filter(g => !DEL_CETRO(g)) }; if (o.base && o.base.includes(CON_MALICIA)) sin = { ...sin, enemigo: { ...q.enemigo, siempre: { ...q.enemigo.siempre, critico: 0 } } }; if (regala) sin = { ...sin, plan: sin.plan.filter(g => g.t !== regala) }; if (regala === 'acometida') sin = { ...sin, enemigo: { ...sin.enemigo, jefe: { ...sin.enemigo.jefe, señal: 0 } } }; if (o.viales) sin = conVial(sin, o.viales); if (o.u === REPARTE) sin = { ...sin, llamas: null };
        fila.pierde = pierde(e, sin, sueltas.length && hay ? ev.notaEn(e, mezcla(q, suma)) : nota[e]);
        if (o.viales) fila.clave = `Cada hueco de vial que dejas vacío te da ${POR_VIAL} de Espíritu.`; else if (fila.pierde === 0) fila.clave = 'En esta etapa te sobra Espíritu: sin ella llevas el mismo ejército.';
      }
      if (hay && !o.u && !mias.length && !fila.busca.length && !o.viales && !enEtapa(o.engarces, e).length && !conEngarce.has(inv)) resto.push(h); else filas.push(fila);
      for (const en of enEtapa(o.engarces, e)) filas.push(en === 'Idol' ? { h, inv, clase: 'engarce', es: 'Un ídolo cualquiera', cualquiera: 1, efecto: 'cuenta para Idolatría' } : { h, inv, clase: 'engarce', ...O.engarce(en), pierde: VIAL.includes(en) ? pierde(e, conVial(q, 1)) : undefined });
    }
    // Una pieza que solo sirve para llevar otra vale lo mismo que ella: los Dedos de árbol, con una maza de dos manos
    for (const f of filas) { const o = en(f.inv).o; if (o.con && f.clase === 'unico') { const p = filas.find(x => x.inv === o.con && x.clase === 'unico'); f.pierde = p.pierde; f.clave = `Sin ellos no puedes llevar ${p.es} en una mano.`; } }
    for (const x of new Set(aporta.map(x => ENGARCE[x.de]).filter(Boolean))) {
      const [inv, k, cada] = DONDE[x], suyas = de(ENGARCE, x), sin = quita(q, suyas), choque = x === 'Greater Rune of Leadership' && q.enemigo && q.enemigo.siempre && q.enemigo.siempre.choque !== undefined, n = k ? Math.round(aporta.filter(y => y.k === k && suyas.includes(y.de)).reduce((s, y) => s + y.n, 0) / cada) || 1 : 1;
      filas.push({ h: en(inv).h, inv, clase: 'engarce', ...O.engarce(x), n, pierde: pierde(e, choque ? { ...sin, enemigo: { ...q.enemigo, siempre: { ...q.enemigo.siempre, choque: 0 } } } : sin) });
    }
    for (const f of filas) if (f.clase === 'engarce' && f.pierde === 0) f.clave = 'En esta etapa no cambia nada: puedes ahorrártelo.';
    for (const f of filas) if (f.en && f.clase === 'engarce') { const r = ev.runas.find(r => r.en === f.en); f.efecto = r ? r.t : EFECTO[f.en]; if (!f.efecto) throw Error(`${b.id}: falta decir qué hace ${f.en}`); }
    if (hay && e === 'final') for (const x of ev.huecos) for (const { n, v } of x.op) { const u = (n.match(/\(([^)]+)\)$/) || [])[1], f = u && v >= CASI_IGUAL && filas.find(f => f.inv === HUECO[x.hueco] && f.clase !== 'engarce' && f.clase !== 'normal'); if (f) (f.otras ||= []).push({ en: u, es: O.unico(u).es, v: Math.round(v) }); }
    // El anillo único es el barato. Donde otro raro del Génesis da más, se dice
    if (hay && e === 'final') { const x = (ev.huecos.find(h => h.hueco === 'Anillo') || { op: [] }).op.find(o => /^Raro del Génesis/.test(o.n)), f = x && x.v >= 1 && filas.find(f => f.en === 'Evergrasping Ring'); if (f) (f.otras ||= []).push({ es: 'otro raro del Árbol del Génesis', v: Math.round(x.v) }); }
    // Otra base que al final mejora la de siempre. variante: la del plan de cálculo que la lleva
    if (hay && e === 'final') for (const f of filas) { const { base, variante } = en(f.inv).o.mejora || {}, x = f.clase === 'raro' && ev.variantes[variante]; if (x) (f.otras ||= []).push({ en: base, es: O.nombre(base), v: Math.round((Math.sqrt((1 + x.andando / 100) * (1 + x.jefe / 100)) - 1) * 100), base: 1 }); }
    for (const f of filas) if (f.clase !== 'engarce') for (const x of (en(f.inv).o.alt || []).map(O.unico)) if (x.nivel <= nivel) (f.otras ||= []).push({ en: x.en, es: x.es, nivel: x.nivel });
    for (const o of t.equipo) if (!o.inv && e !== 'campana') filas.push({ h: o.h, clase: 'joya', es: o.es, t: o.t, bases: (o.base || []).map(en => ({ en, es: O.nombre(en) })) });
    filas.sort((x, y) => (y.pierde ?? -1) - (x.pierde ?? -1));
    // Un lujo cuesta un divino o más, y medio como poco por cada 1 % de daño. No entra en la suma de la etapa
    for (const f of filas) { const div = f.precio ? f.precio.div * (f.n || 1) : 0; if (hay && div >= 1 && div >= .5 * (f.pierde || 0)) f.lujo = 1; }
    const total = filas.reduce((s, f) => s + (f.precio && !f.lujo ? f.precio.div * (f.n || 1) : 0), 0);
    return [e, { filas, luego, resto: [...new Set(resto.map((h, i) => resto.indexOf(h) !== i || resto.lastIndexOf(h) !== i ? h + 's' : h))], faltan: b.atr ? b.atr[e].equipo : null, total: total ? O.enMoneda(total) : null }];
  }));
}

/* Lo que el juego enseña en cada hueco del inventario según tu nivel: la pieza que toca y, en una rara, lo mejor que puede traer hasta el corte siguiente. texto(o, busca, inv, desde) lo escribe quien hace el archivo; desde: el nivel que falta para llevarla */
const CORTES = [...new Set([...TRAMOS.map(t => t.desde), 78, 82])];
function inventario(b, texto) {
  return b.t.equipo.filter(o => o.inv).flatMap(o => {
    const cortes = [...new Set([...CORTES, ...[o, o.antes].filter(Boolean).map(pide)])].sort((x, y) => x - y), r = [], usa = etiquetas(b.equipo.final), hay = !!b.ev.base;
    cortes.forEach((n, i) => {
      const hasta = i + 1 < cortes.length ? cortes[i + 1] - 1 : 100, ya = toca(o, n), p = ya || o.antes || o, q0 = deQue(p, o.inv), suyas = Object.keys(RARO).filter(k => RARO[k] === o.inv), busca = p.u || !ya ? [] : claves(q0).filter(k => !hay || usa.some(x => x.k === k && suyas.includes(x.de))).map(k => O.mejor(q0, k, hasta)).filter(Boolean);
      const t = texto({ ...p, es: nombra(p, o.h) }, busca, o.inv, ya ? 0 : pide(p)), u = r[r.length - 1];
      if (u && u.additional_text === t && u.unique_name === p.u) u.level_interval[1] = hasta; else r.push({ inventory_id: o.inv, level_interval: [n, hasta], ...(p.u ? { unique_name: p.u } : {}), additional_text: t });
    });
    return r;
  });
}

// Las clases de objeto que pueden subir el nivel de los esbirros. niveles: con qué afijo y desde qué nivel de objeto sale cada escalón
const NIVELES = { Sceptres: 'Offhand1', Helmets: 'Helm1', Amulets: 'Amulet1', Belts: 'Belt1' };
/* Lo que tiene que señalar el filtro de una clase: la suma de lo que buscan sus ejércitos. listas: [[build montada, su lista]].
   Entran también los engarces que suman algo y los únicos que en la comparación igualan o mejoran a los recomendados */
function paraFiltro(listas) {
  const filas = listas.flatMap(([, l]) => Object.values(l).flatMap(x => x.filas)), junta = l => [...new Set(l)].sort(), unicos = {};
  const suma = en => { const { base, es } = O.unico(en); (unicos[base] ||= new Set()).add(es); };
  for (const f of filas) { if (f.clase === 'unico') suma(f.en); for (const o of f.otras || []) if (o.en && !o.base && (o.v === undefined || o.v >= 0)) suma(o.en); }
  for (const [b] of listas) { for (const o of b.t.equipo) for (const p of [o, o.antes]) if (p && p.u) suma(p.u); for (const en of b.t.escuderoLleva || []) suma(en); }
  if (unicos[O.unico('Chober Chaber').base]) suma('Treefingers'); // sin ellos no cabe en una mano
  const bases = c => junta(listas.flatMap(([b]) => b.t.equipo.flatMap(o => [o, o.antes]).filter(p => p && p.base && c(p)).flatMap(p => p.base)));
  return {
    unicos: Object.fromEntries(Object.entries(unicos).sort(([a], [b]) => a < b ? -1 : 1).map(([k, v]) => [k, [...v].sort()])),
    engarces: junta([...filas.filter(f => f.clase === 'engarce' && !f.cualquiera).map(f => f.en), ...listas.flatMap(([b]) => b.ev.runas.filter(r => r.v >= 1.5).map(r => r.en))]), idolos: filas.some(f => f.cualquiera), afijos: junta(listas.flatMap(([b]) => b.t.equipo.flatMap(o => [o, o.antes].filter(p => p && !p.u).map(p => Object.keys(NIVELES).find(c => NIVELES[c] === deQue(p, o.inv)))).filter(Boolean))),
    cetros: junta([...bases(p => / Sceptre$/.test(p.base[0])), ...filas.flatMap(f => (f.otras || []).filter(o => o.base).map(o => o.en))]), joyas: bases(p => /^(Sapphire|Emerald|Ruby)$/.test(p.base[0])), regalos: bases(esGenesis),
    linaje: junta(listas.flatMap(([b]) => b.gemas.flatMap(g => g.aux.filter(a => a.linaje).map(a => a.en))))
  };
}
const niveles = Object.fromEntries(Object.entries(NIVELES).map(([clase, inv]) => [clase, O.tramos(inv, 'nivel').map(({ o, a, afijo }) => ({ o, n: a, afijo }))]));
module.exports = { UNICO, ENGARCE, NO_ES_OBJETO, ETAPA, ETAPAS, conVial, toca, deEsbirros, lista, inventario, paraFiltro, niveles };
