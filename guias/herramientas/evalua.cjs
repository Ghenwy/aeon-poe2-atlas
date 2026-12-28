// Convierte una ruta resuelta en cifras: ejército por etapa, valor de cada mejora y comparación de objetos por hueco.
const fs = require('fs'), path = require('path'), M = require('./motor.cjs'), { builds, mezcla } = require('./plan-calculo.cjs'), { quita, conEstandarte, conChober, conSeñal } = require('./equipo.cjs'), { TROPAS, JOYA, prepara, calcula } = require('./ejercito.cjs'), { atacantes, contra, NIVEL } = require('./grupo.cjs'), { lee, suma } = require('./arbol.cjs'), { MODS } = require('./bestias.cjs'), { ASISTENCIAS } = require('./asistencias.cjs'), nom = require('./nombres.cjs');
// solo, mano y choque no son cifras de una lista: a quién llega, si depende de lo que señales tú y qué electrocución permite esa pieza
const lista = (x, de) => Object.fromEntries(Object.entries(x).filter(([k]) => !['solo', 'mano', 'choque'].includes(k)).map(([k, n]) => [k, [{ de, ...(typeof n === 'object' ? n : { n }), ...(x.solo ? { solo: x.solo } : {}), ...(x.mano ? { mano: 1 } : {}) }]]));
// A quién puede dar niveles un Prisma de creencia, según poe2db: a lo que se talla. Los Guerreros del cetro y lo que da una ascendencia no están
const CON_PRISMA = u => u.pct || /^(Spectre: |Skeletal (?!Warrior)|Raise Zombie$|Ravenous Swarm$|Raging Spirits$|Unearth$|Wolf Pack$)/.test(u.en);
// Mejoras sueltas: cuánto sube el ejército final si añades solo eso
const MEJORAS = [
  ['+1 nivel a las habilidades de esbirros', { nivel: 1 }], ['+50 de Espíritu', { espiritu: 50 }], ['10 % de eficiencia de reserva', { efi: 10 }], ['20 % del daño como caos adicional', { extra: 20 }],
  ['10 % de velocidad de ataque y lanzamiento', { vel: 10 }], ['50 % de daño aumentado', { inc: 50 }], ['+1 al límite de esbirros temporales', { limite: 1 }],
  // Una marca de sangre cambia un sufijo por otro al azar: se cuenta la media de lo que da el que buscamos
  ['Marca de sangre en el anillo: de 5 a 10 % de eficiencia de reserva', { efi: 7.5 }]
];
const MARCA_VIAL = ['Marca de sangre en el cinturón: un hueco de vial más', { espiritu: 40 }];
// Alternativas por hueco. de = lo que aportaba el objeto de referencia, que se quita; op = lo que aporta el nuevo
const HUECOS = {
  muertos: [
    // Las dos primeras, según el mazo que lleve la referencia. Un escudo o un foco se quedan sin la Runa de liderazgo, que solo cabe en un arma de guerra. choque: el que quita o da cada opción a quien electrocuta con esas runas
    ...[['Trenchtimbre', 'Timbre de trinchera', ['Chober Chaber con Dedos de árbol (Chober Chaber)', { nivel: 2, espiritu: 50, extra: { n: 10, como: 'ray', base: 'fis' }, choque: 19 }]], ['Chober Chaber', 'Chober Chaber + Dedos de árbol', ['Timbre de trinchera (Trenchtimbre)', { nivel: 2, extra: { n: -10, como: 'ray', base: 'fis' }, choque: 16 }]]].flatMap(([lleva, ref, otro]) => [
    { hueco: 'Mano principal', lleva, ref, de: [lleva], op: [otro, ['Mazo raro sin mejoras de esbirros', {}]] },
    { hueco: 'Pareja del cetro', lleva, choque: 0, ref: ref + ' en la otra mano', de: [lleva, 'Runa de liderazgo', 'Runas de liderazgo'], op: [['Escudo Guardián prismático (Prism Guardian)', { espiritu: 50 }], ['Foco Convocación de carroña (Carrion Call)', { inc: 25 }], ['Foco raro', {}]] }]),
    { hueco: 'Casco', ref: 'Raro con +2 a esbirros', de: ['casco'], op: [['Mirada lasciva (Leer Cast)', { inc: 50 }], ["Aullido del alfa (Alpha's Howl)", { espiritu: 60 }]] },
    { hueco: 'Armadura', ref: 'Rara con +59 de Espíritu', de: ['cuerpo'], op: [['Vis Mortis', { extra: 30 }], ['Amanecer envolvente (Enfolding Dawn)', { espiritu: 100 }], ['Manto de almas (Soul Mantle)', { espiritu: 75 }], ['Sacrosanto (Sacrosanctum)', { espiritu: 25, limite: 2 }]] },
    { hueco: 'Amuleto', ref: 'Raro con +3 a esbirros y +48 de Espíritu', de: ['amuleto'], op: [['Fijación de Yix (Fixation of Yix)', { vel: 15 }], ['Fusión de huesos (Bonemeld)', { nivel: 2 }]] },
    { hueco: 'Anillo', ref: 'Anillo del agarre eterno (Evergrasping Ring)', de: ['Evergrasping Ring'], op: [['Raro del Génesis: 30 % de daño, 9 % de velocidad y 40 % de probabilidad de crítico', { inc: 30, vel: 9, crit: 40 }], ['Raro sin mejoras de esbirros', {}]] },
    { hueco: 'Cinturón', ref: 'Raro del Génesis con +2 a esbirros y 8 % de eficiencia', de: ['cinturón'], op: [['Raro sin mejoras de esbirros', {}]] },
    { hueco: 'Botas', ref: 'Huesos de Ullr (Bones of Ullr)', de: ['Huesos de Ullr'], op: [['Raras', {}]] }
  ],
  companeros: [
    { hueco: 'Mano principal', ref: 'Marohi Erqi + Dedos de árbol', de: ['Equilibrio de Mórrigan'], op: [['El martillo de la fe (The Hammer of Faith)', { arma: { n: 398, solo: 'comp' } }], ['Chober Chaber', { nivel: 2, espiritu: 50, arma: { n: 105, solo: 'comp' } }], ['Mazo raro de dos manos con 450 de daño medio', { arma: { n: 270, solo: 'comp' } }]] },
    { hueco: 'Casco', ref: 'Raro con +2 a esbirros', de: ['casco'], op: [['Mirada lasciva (Leer Cast)', { inc: 50 }]] },
    { hueco: 'Amuleto', ref: 'Raro con +3 a esbirros y +48 de Espíritu', de: ['amuleto'], op: [['Fijación de Yix (Fixation of Yix)', { vel: 15 }]] },
    { hueco: 'Anillo', ref: 'Raro del Génesis: 30 % de daño, 40 % de crítico y 28 % de daño crítico', de: ['anillo de crítico'], op: [['Anillo del agarre eterno (Evergrasping Ring)', { extra: 20 }], ['Otro raro con 30 % de daño y 9 % de velocidad', { inc: 30, vel: 9 }]] },
    { hueco: 'Cinturón', ref: 'Raro del Génesis con +2 a esbirros y 8 % de eficiencia', de: ['cinturón'], op: [['Raro sin mejoras de esbirros', {}]] }
  ]
};
// Engarces: lo que aporta una copia de cada uno sobre la pieza sin engarzar
const RAYO = { extra: { n: 10, como: 'ray', base: 'fis' } };
const RUNAS = {
  muertos: { quita: ['ídolos', 'Ídolo de Ralakesh', 'Runas de liderazgo'], lista: [
    ['Cetro', 'Primate Idol', { inc: 40 }, '40 % de daño de aliados'], ['Cetro', 'Ancient Rune of the Horde', { vel: 8 }, '8 % de velocidad de ataque y lanzamiento', 1], ['Cetro', 'Snake Idol', { vel: 10, solo: 'ataque' }, '10 % de velocidad de ataque de aliados'],
    ['Cetro', 'Rabbit Idol', { espiritu: 15 }, '15 % de Espíritu del cetro', 1],
    ['Mazo', 'Greater Rune of Leadership', RAYO, '10 % del daño físico de esbirros como rayo adicional'], ['Mazo', 'Soul Core of Azcapa', { espiritu: 15 }, '+15 de Espíritu'],
    ['Casco', 'Idol of Ralakesh', { efi: 8 }, '8 % de eficiencia de reserva de esbirros', 1], ['Casco', "Atziri's Soul Core of Devotion", { pctEspiritu: 5 }, '1 % de Espíritu por objeto corrupto, contando cinco', 1], ['Armadura', 'Carved Majesty', { espiritu: 9 }, '+3 de Espíritu por ídolo engarzado, contando tres', 1]
  ] },
  // La Runa de liderazgo vale sobre todo porque electrocuta: con una sola ya lo haces más de ocho de cada diez segundos
  companeros: { quita: ['Ídolo del primate', 'Ídolo de Ralakesh', 'Runas de liderazgo', 'Majestad grabada, al señalado'], choque: 0, lista: [
    // Un elemento al azar en cada golpe. El enemigo resiste los tres igual, así que da lo mismo cuál se ponga
    ['Cetro', 'Primate Idol', { inc: 40 }, '40 % de daño de aliados'], ['Cetro', 'Hawk Idol', { vel: 12, solo: 'comp' }, '12 % de velocidad de ataque de compañeros', 1], ['Cetro', 'Snake Idol', { vel: 10, solo: 'ataque' }, '10 % de velocidad de ataque de aliados'],
    ['Cetro', 'Rune of the Hunt', { inc: 30, solo: 'comp' }, '30 % de daño de compañeros', 1], ['Cetro', 'Ancient Rune of the Horde', { vel: 8 }, '8 % de velocidad de ataque y lanzamiento', 1], ['Cetro', 'Idol of the Sycophant', { extra: { n: 20, como: 'fue' }, solo: 'comp' }, '20 % del daño de compañeros como elemento al azar. Les quita 20 % de resistencias elementales', 1],
    ['Mazo', 'Greater Rune of Leadership', { ...RAYO, choque: 17 }, '10 % del daño físico de esbirros como rayo adicional, que además electrocuta'], ['Guantes', 'Carved Majesty', { vel: 20, solo: 'comp', mano: 1 }, 'Fervor, 20 % de velocidad, para los compañeros que golpean a lo que has señalado', 1], ['Casco', 'Idol of Ralakesh', { efi: 8 }, '8 % de eficiencia de reserva de esbirros', 1]
  ] }
};
/* Exigencia del Soberano pálido con Afinidad de liderazgo superior, en lugar de un zafiro. Lo que da depende de cuántas piezas lleven una mejora de esbirros, y el equipo de referencia lleva seis.
   La séptima los hace gigantes: sobra Seguimiento gigantesco, con su 25 % menos de eficiencia. Quien ya lleva dos raros del Génesis la tiene (ya). A los demás les sale de cambiar el Anillo del agarre eterno por otro raro del Génesis, o de una armadura con base Manto de corvus: lo que trae de serie, 1 o 2 al límite de esbirros temporales, lleva la etiqueta de esbirros, y Path of Building cuenta también lo que viene de serie */
const EXIGENCIA = { inc: 18 - 10, vel: -3, efi: 6, vida: 16 }, AGARRE = 'Evergrasping Ring', OTRO_ANILLO = { inc: 30, vel: 9, crit: 40 }, CORVUS = { limite: 1.5 };
// Nota de un ejército: media geométrica de lo que hace andando y contra un jefe
const nota = r => Math.sqrt(r.andando * r.jefe);
/* Un zafiro perdido en el tiempo hace que las pasivas compradas a su alrededor den algo más. Contamos uno con lo mejor que puede traer: 2 % de daño de esbirros por cada pequeña, y 2 % de velocidad y 12 % de daño crítico por cada notable. Los nodos de atributo no cuentan.
   Radio y lo que queda de las pequeñas: el grande les quita un 25 %. Son los de Path of Building, por 0,84 desde que la 1.0 recortó los radios */
const RADIOS = [[1000 * .84, 1], [1300 * .84, .75]], MEJOR = 1.5;
function perdidas(G, seq, s, vale) {
  const libre = { ...s, J: (s.J || 0) - 1 }, sin = vale(libre), pct = x => (vale(x) / sin - 1) * 100, rara = pct(s);
  return seq.filter(i => G.N[i].isJewelSocket).map(j => RADIOS.map(([radio, queda]) => {
    const cerca = seq.map(i => G.N[i]).filter(n => !n.isKeystone && !n.isJewelSocket && !n.isGenericAttribute && Math.hypot(n.x - G.N[j].x, n.y - G.N[j].y) <= radio), N = cerca.filter(n => n.isNotable).length, p = cerca.filter(n => !n.isNotable), x = suma({ ...libre }, { D: 2 * p.length * queda, S: 2 * N, C: 12 * N });
    for (const n of p) suma(x, lee(n), queda - 1); return { punto: seq.indexOf(j) + 1, grande: queda < 1, v: pct(x), rara };
  }).sort((a, b) => b.v - a.v)[0]).filter(x => x.v > rara + MEJOR).sort((a, b) => b.v - a.v);
}
// Lo que solo reciben los aliados que tienes en tu presencia, aparte de las pasivas que lo dicen
const EN_PRESENCIA = { inc: { cetro: 'tu cetro' }, vel: { cetro: 'tu cetro' }, extra: { 'Evergrasping Ring': 'tu Anillo del agarre eterno', 'Poder profano': 'Conducto nigromántico' }, arma: { 'Mira cómo lo hago': 'Mira cómo lo hago' } };
// Las unciones de un árbol, de más a menos daño para ese ejército. Sin ejército que calcular, por la utilidad del árbol
const ungidas = (b, G, S, enRuta) => { const q = b.equipo.final, hay = q.plan.length > 0, l = M.unciones(G, S, M.utilidad(q, b.perfil, b.clase, true), enRuta, 12).map(x => ({ ...x, total: hay ? nota(prepara({ ...q, fino: 1 }, b.perfil)(suma({ ...S }, lee(G.N[x.id])))) : 0 })); return hay ? l.sort((x, y) => y.total - x.total) : l; };
function evalua(id) {
  const b = builds[id], r = JSON.parse(fs.readFileSync(path.join(__dirname, 'datos/res', (b.arbol || id) + '.json'), 'utf8')), G = M.grafo(b.clase, b.op || {}), p = b.perfil, seq = r.seq.map(String), N1 = b.N1 || 60, fin = seq.length, hay = b.equipo.final.plan.length > 0;
  const S = k => { const s = {}; seq.slice(0, k).forEach(i => suma(s, G.st[G.ix[i]])); return s; }, con = (k, i) => suma(S(k), lee(G.N[i]));
  const mide = (q, s) => prepara({ ...q, fino: 1 }, p)(s), final = b.equipo.final;
  const enRuta = new Set(seq), unc = ungidas(b, G, S(fin), enRuta);
  // Las que más protegen a los esbirros: lo que ganan en vida, resistencias y resurrección, sin contar el daño
  const Uv = M.utilidad(final, { ...p, wDef: 0 }, b.clase), dano = M.utilidad(final, { ...p, wDef: 0, wVida: 0, wRes: 0, wRev: 0 }, b.clase), aguante = M.unciones(G, S(fin), s => Uv(s) - dano(s), enRuta, 4);
  const u = unc[0], etapa = { campana: S(N1), mapas: con(N1 + 25, u.id), final: con(fin, u.id) };
  const ejercito = Object.fromEntries(Object.entries(b.equipo).map(([e, q]) => [e, calcula(q, etapa[e], p)]));
  const ref = hay ? mide(final, etapa.final) : { andando: 0, jefe: 0 }, base = nota(ref), sube = (q, s = etapa.final) => base ? (nota(mide(q, s)) / base - 1) * 100 : 0;
  const mejoras = base ? [...MEJORAS, ...(final.viales === undefined ? [] : [MARCA_VIAL])].map(([n, x]) => ({ n, v: sube(mezcla(final, lista(x, 'm'))) })) : [], tipo = p.comp ? 'companeros' : 'muertos';
  const agarre = (final.extra || []).some(x => x.de === AGARRE), conSeis = mezcla(final, lista(EXIGENCIA, 'm')), conSiete = q => sube({ ...q, gigante: 1 }, { ...etapa.final, G: 0, Em: etapa.final.Em - 25 }), exigencia = base && tipo === 'muertos' && etapa.final.G ? { seis: sube(conSeis), anillo: conSiete(agarre ? mezcla(quita(conSeis, [AGARRE]), lista(OTRO_ANILLO, 'm')) : conSeis), ya: !agarre, corvus: conSiete(mezcla(conSeis, lista(CORVUS, 'm'))) } : null;
  // La armadura protege menos que una túnica: solo se recomienda si se nota
  if (exigencia) { exigencia.armadura = agarre && exigencia.corvus > exigencia.anillo + 1; exigencia.siete = exigencia.armadura ? exigencia.corvus : exigencia.anillo; }
  if (exigencia) mejoras.push({ n: 'Exigencia del Soberano pálido con Liderazgo superior y siete piezas de esbirros', en: "Pale Sovereign's Demand", desde: 1, v: exigencia.siete });
  const joyas = base ? perdidas(G, seq, etapa.final, s => nota(mide(final, s))) : [];
  if (joyas.length) mejoras.push({ n: `Zafiro perdido en el tiempo en el punto ${joyas[0].punto}, en lugar de uno raro`, v: ((100 + joyas[0].v) / (100 + joyas[0].rara) - 1) * 100 });
  // Prisma de creencia: de 1 a 3 niveles a una sola habilidad. Contamos 2, en la tropa que más los agradece, y que ocupa el hueco de un zafiro raro
  const prisma = base && etapa.final.J ? final.plan.filter(g => CON_PRISMA(TROPAS[g.t])).map(g => ({ t: g.t, v: sube({ ...final, plan: final.plan.map(x => x === g ? { ...x, sube: (x.sube || 0) + 2 } : x) }, { ...etapa.final, J: etapa.final.J - 1 }) })).sort((a, c) => c.v - a.v)[0] : null;
  // El de los espectros vale para cualquiera que hayas capturado, y el de las bestias, para cualquiera que hayas domado
  if (prisma) { const u = TROPAS[prisma.t]; prisma.a = /^Espectro: /.test(u.es) ? 'los espectros' : u.pct ? 'las bestias domadas' : nom(u.en) || u.es; if (prisma.v >= 3) mejoras.push({ n: `Prisma de creencia con +2 a ${prisma.a}, en lugar de un zafiro`, v: prisma.v }); }
  // La gema de linaje que más cambia la cuenta: las tres granadas de Disparo múltiple, sin que pierdan fuerza. Solo donde las Guardias son la tropa gruesa
  const granaderos = base && final.plan.find(g => g.t === 'guardia' && g.n === 'resto'), hyrri = granaderos ? sube({ ...final, plan: final.plan.map(x => x === granaderos ? { ...x, sop: x.sop.map(n => n === 'Multishot II' ? "Hyrri's Draw" : n) } : x) }) : 0;
  if (hyrri) mejoras.push({ n: 'Tensión de Hyrri en tus Guardias vaal, en lugar de Disparo múltiple II', en: "Hyrri's Draw", v: hyrri });
  // Rejuvenecimiento de Khatal, en Hacia la fisura: con las llamas les llega también recuperación de enfriamiento. Solo se nota en quien espera a su recarga, como la Guardia vaal
  const khatal = final.llamas ? sube(mezcla(final, lista({ recarga: ejercito.final.llamas.khatal }, 'Rejuvenecimiento de Khatal'))) : 0;
  if (khatal >= 5) mejoras.push({ n: 'Rejuvenecimiento de Khatal en Hacia la fisura, si les llega a tus tropas como las llamas', en: "Khatal's Rejuvenation", v: khatal });
  // Lujuria de Arakaali, en la gema y el hueco donde más cambia la cuenta. Pide que alguien envenene: siempre es el enjambre
  const LUJURIA = "Arakaali's Lust", lujuria = base && final.plan.some(g => TROPAS[g.t].envenena) ? final.plan.filter(g => ASISTENCIAS[LUJURIA].si(TROPAS[g.t])).flatMap(g => (g.sop || []).map((n, i) => ({ en: TROPAS[g.t].es.replace('Espectro: ', ''), quita: nom(n), v: sube({ ...final, plan: final.plan.map(x => x === g ? { ...x, sop: x.sop.map((y, j) => j === i ? LUJURIA : y) } : x) }) }))).sort((a, c) => c.v - a.v)[0] : null;
  if (lujuria) mejoras.push({ n: `Lujuria de Arakaali en la gema de ${lujuria.en}, si el enemigo junta cinco venenos`, en: LUJURIA, v: lujuria.v });
  // Fervor para toda la tropa. La runa lo da mientras tu barrera rúnica está baja, y solo el Magus, que es del Infernalista, puede gastarla por ti. Ocupa el sitio de un Ídolo del primate
  const fervor = base && b.arbol === 'bruja-arbol-infernalista' ? sube(mezcla(final, lista({ vel: 20, inc: -40 }, 'Fervor'))) : 0;
  if (fervor >= 1) mejoras.push({ n: 'Fervor para toda tu tropa: Runa protectora de guardaespaldas, en lugar de un Ídolo del primate', en: 'Warding Rune of Bodyguards', v: fervor });
  // Otro hueco de joya, en los guantes. No cabe con Dedos de árbol ni con una runa que haga falta ahí
  const enGuantes = base && etapa.final.J < JOYA.tope && !((final.da || {}).F >= 17) && !(final.gloria || []).length ? sube(final, { ...etapa.final, J: etapa.final.J + 1 }) : 0;
  if (enGuantes) mejoras.push({ n: 'Un hueco de joya en los guantes, con un zafiro raro: Epifanía de Cadigan, que destruye sus engarces', en: "Cadigan's Epiphany", v: enGuantes });
  // Forjar la maza solo le sirve a quien reparte su daño entre la tropa: Chober Chaber pasa de 176 a 272 de media, con calidad, y Mira cómo lo hago da la cuarta parte
  const maza = base && (final.arma || []).some(x => x.de === 'Mira cómo lo hago') ? sube({ ...final, arma: final.arma.map(x => ({ ...x, n: x.n * 272 / 176 })) }) : 0;
  if (maza) mejoras.push({ n: 'Forjar Chober Chaber: 485 de verisium y un Emblema del círculo de Medved', v: maza });
  // La calidad de cada gema: cuánto baja el ejército si la de esa tropa no tiene ninguna. Solo las que ganan daño con ella y se notan
  const calidad = base ? final.plan.filter(g => TROPAS[g.t].calidad).map(g => ({ t: g.t, v: -sube({ ...final, plan: final.plan.map(x => x === g ? { ...x, factor: (x.factor || 1) / TROPAS[g.t].calidad } : x) }) })).filter(x => x.v >= 5) : [];
  const conChoque = (q, choque) => choque === undefined ? q : { ...q, enemigo: { ...q.enemigo, siempre: { ...(q.enemigo || {}).siempre, choque } } }, propio = ((final.enemigo || {}).siempre || {}).choque;
  const huecos = base ? HUECOS[tipo].filter(h => !h.lleva || final.nivel.some(x => x.de === h.lleva)).map(h => ({ hueco: h.hueco, ref: h.ref, op: h.op.map(([n, x]) => ({ n, v: sube(conChoque(mezcla(quita(final, h.de), lista(x, n)), propio ? x.choque ?? h.choque : undefined)) })) })) : [];
  const L = RUNAS[tipo], pelado = conChoque(quita(final, L.quita), L.choque), sinRunas = base && nota(mide(pelado, etapa.final));
  const runas = base ? L.lista.map(([hueco, en, x, t, limite]) => ({ hueco, en, t, limite, v: (nota(mide(conChoque(mezcla(pelado, lista(x, en)), x.choque), etapa.final)) / sinRunas - 1) * 100 })).sort((a, c) => c.v - a.v) : [];
  // Cuánto baja el ejército final sin una de sus tropas, sin algo que le da el equipo o la ascendencia, y cuánto cambia con otra mezcla
  const sin = Object.fromEntries(final.plan.map(g => [g.t, base ? -sube({ ...final, plan: final.plan.filter(x => x !== g) }) : 0])), pierde = de => -sube(quita(final, [de])), quitaSop = (t, n) => -sube({ ...final, plan: final.plan.map(g => g.t === t ? { ...g, sop: g.sop.filter(x => x !== n) } : g) });
  const compara = q => { const r = mide(q, etapa.final); return { andando: (r.andando / ref.andando - 1) * 100, jefe: (r.jefe / ref.jefe - 1) * 100 }; }, variantes = Object.fromEntries(Object.entries((b.o || {}).variantes || {}).map(([k, x]) => [k, compara(b.con(x).equipo.final)]));
  // deja: a qué tropas quita el hueco de gema quien los tiene todos llenos
  if (base && !final.plan.some(g => g.t === 'estandarte')) variantes.estandarte = compara(conEstandarte(final, b.deja));
  // Quien levanta algo con el segundo set ya lo tiene ocupado
  if (base && !final.plan.some(g => g.sin)) variantes.senal = compara(conSeñal(final, b.deja));
  if (final.nivel.some(x => x.de === 'Trenchtimbre')) variantes.chober = compara(conChober(final));
  // Los zombis de la Mano: no gastan Espíritu y van en el hueco del comodín
  if (variantes.zombis) mejoras.push({ n: 'Diez zombis levantados con la Mano de lágrimas negras, en el segundo set de armas', en: 'Hand of Weeping Black', v: (Math.sqrt((1 + variantes.zombis.andando / 100) * (1 + variantes.zombis.jefe / 100)) - 1) * 100 });
  // Qué vale cada modificador al domar, en la bestia única y en otra cualquiera, partiendo de bestias que no traen ninguno
  const alDomar = final.plan.some(g => g.mods) ? (() => { const pel = final.plan.map(g => ({ ...g, mods: [] })), v0 = nota(mide({ ...final, plan: pel }, etapa.final)), en = (t, k) => (nota(mide({ ...final, plan: pel.map(g => g.t === t ? { ...g, mods: [k] } : g) }, etapa.final)) / v0 - 1) * 100; return Object.entries(MODS).map(([k, m]) => ({ es: m.es, en: m.en, t: m.t, unica: en('sargento', k), otra: en('carronero', k) })).sort((a, c) => c.unica - a.unica); })() : null;
  // Cuánto baja el ejército si te separas de él, y si además el enjambre no alcanza a nadie. La presencia llega a 4 metros, más lo que la agrande el árbol
  const grita = [...seq, u.id].flatMap(i => G.N[i].txt.flatMap(s => s.split('\n'))).reduce((t, l) => t + +((l.match(/^Allies in your Presence deal (\d+)% increased Damage$/) || [])[1] || 0), 0), solos = { ...final, ...Object.fromEntries(Object.entries(EN_PRESENCIA).map(([k, de]) => [k, (final[k] || []).filter(x => !de[x.de])])), llamas: null }, sinGritos = { ...etapa.final, D: etapa.final.D - grita }, atras = q => ({ ...q, plan: q.plan.map(g => g.t === 'enjambre' ? { ...g, lejos: 1 } : g) });
  const lejos = base ? { radio: 4 * Math.sqrt(1 + (etapa.final.P || 0) / 100), da: [...new Set(Object.entries(EN_PRESENCIA).flatMap(([k, de]) => (final[k] || []).map(x => de[x.de]).filter(Boolean))), ...(final.llamas ? ['tus llamas'] : []), ...(grita ? ['alguna pasiva'] : [])], enjambre: -sube(atras(final)), presencia: -sube(solos, sinGritos), todo: -sube(atras(solos), sinGritos) } : null;
  // Nota del ejército en una etapa con otro equipo: con ella se ordena la lista de la compra
  const notaEn = (e, q) => nota(mide(q, etapa[e]));
  return { id, alDomar, joyas, prisma, exigencia, hyrri, lujuria, fervor, calidad, etapa, notaEn, sin, lejos, pierde, quita: quitaSop, variantes, runas, clase: b.clase, op: b.op || {}, utiles: [...(b.obliga || []), ...(b.vale || [])], seq: r.seq, N1, S: { campana: S(N1), mapas: S(N1 + 25), final: S(fin) }, uncion: u, unciones: unc.slice(0, 5), uncionesAguante: aguante, ejercito, mejoras: mejoras.filter(x => x.v > .4).sort((a, c) => c.v - a.v), huecos, base, andando: ref.andando, jefe: ref.jefe, tipo };
}
// Cada ejército con cada ascendencia de su clase, terminado: su nota, lo que hace andando, lo que hace contra un jefe y, de grupo, más cuanto menos tiempo les deja para pegarte. De las que tienen varias opciones, como la maldición, se queda la mejor. Cada una lleva la unción que más le sirve a ese ejército, igual que su guía
function ascendencias(clase, ids, variantes) {
  const { conOtra } = require(`./clases/${clase}.cjs`), S = {}, todo = b => { const r = JSON.parse(fs.readFileSync(path.join(__dirname, 'datos/res', b.arbol + '.json'), 'utf8')), G = M.grafo(b.clase, b.op || {}); return { G, enRuta: new Set(r.seq.map(String)), S: r.seq.reduce((s, i) => suma(s, G.st[G.ix[i]]), {}) }; };
  const con = b => { const q = b.equipo.final, a = S[b.arbol + JSON.stringify(b.op || {})] ||= todo(b), suS = suma({ ...a.S }, lee(a.G.N[ungidas(b, a.G, a.S, a.enRuta)[0].id])), r = prepara({ ...q, fino: 1 }, b.perfil)(suS); return { nota: nota(r), andando: r.andando, jefe: r.jefe, grupo: 1 / contra(atacantes(calcula(q, suS, b.perfil), q, suS), NIVEL.final).libres }; };
  return ids.map(id => ({ id, v: Object.fromEntries(variantes.map(a => [a, conOtra(id, a).map(con).reduce((m, x) => x.nota > m.nota ? x : m)])) }));
}
module.exports = { evalua, nota, ascendencias };
if (require.main === module) { const M6 = n => (n / 1e6).toFixed(2) + ' M', l = process.argv[2] ? [process.argv[2]] : Object.keys(builds); for (const id of l) { const e = evalua(id), f = e.ejercito.final; console.log(`\n${id}: andando ${M6(e.andando)}, jefe ${M6(e.jefe)} | mapas ${M6(e.ejercito.mapas.andando)} y ${M6(e.ejercito.mapas.jefe)} | campaña ${M6(e.ejercito.campana.andando)} y ${M6(e.ejercito.campana.jefe)} | nivel ${f.nivel} Espíritu ${f.espiritu} libre ${f.libre}`); console.log('  ' + f.filas.map(x => `${x.uds} ${x.es} (${Math.round(x.andando / (e.andando || 1) * 100)} y ${Math.round(x.jefe / (e.jefe || 1) * 100)} %)`).join(', ')); if (process.argv[2]) { console.log(e.mejoras.map(x => '  ' + x.n + ' → +' + x.v.toFixed(1) + ' %').join('\n')); e.huecos.forEach(h => console.log('  ' + h.hueco + ' [' + h.ref + ']: ' + h.op.map(o => o.n + ' ' + (o.v >= 0 ? '+' : '') + o.v.toFixed(0) + ' %').join(' · '))); console.log('  unciones: ' + e.unciones.map(x => x.nombre).join(', ')); console.log('  runas: ' + e.runas.map(x => x.en + ' ' + x.v.toFixed(1)).join(' · ')); } } }
