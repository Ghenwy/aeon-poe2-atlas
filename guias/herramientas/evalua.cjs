// Convierte una ruta resuelta en cifras: ejército por etapa, valor de cada mejora y comparación de objetos por hueco.
const fs = require('fs'), path = require('path'), M = require('./motor.cjs'), { builds, mezcla } = require('./plan-calculo.cjs'), { calcula } = require('./ejercito.cjs'), { lee, suma } = require('./arbol.cjs');
const quita = (b, de) => { const o = {}; for (const k in b) o[k] = Array.isArray(b[k]) && k !== 'plan' ? b[k].filter(x => !de.includes(x.de)) : b[k]; return o; };
// Mejoras sueltas: cuánto sube el daño total del ejército final
const MEJORAS = [
  ['+1 nivel a las habilidades de esbirros', { nivel: [{ de: 'm', n: 1 }] }], ['+50 de Espíritu', { espiritu: [{ de: 'm', n: 50 }] }], ['10 % de eficiencia de reserva', { efi: [{ de: 'm', n: 10 }] }],
  ['20 % del daño como caos adicional', { extra: [{ de: 'm', n: 20 }] }], ['10 % de velocidad de ataque y lanzamiento', { vel: [{ de: 'm', n: 10 }] }], ['50 % de daño aumentado', { inc: [{ de: 'm', n: 50 }] }],
  ['+1 al límite de esbirros temporales', { limite: [{ de: 'm', n: 1 }] }], ['60 % de daño aumentado con órdenes', { incOrden: [{ de: 'm', n: 60 }] }]
];
// Alternativas por hueco para el ejército de no muertos. quita = lo que aportaba el objeto de referencia; pon = lo que aporta el nuevo
const HUECOS = {
  muertos: [
    { hueco: 'Mano principal', ref: 'Chober Chaber + Dedos de árbol', de: ['Chober Chaber'], op: [['Timbre de trinchera (Trenchtimbre)', { nivel: 2 }], ['Mazo raro sin mejoras de esbirros', {}]] },
    { hueco: 'Pareja del cetro', ref: 'Chober Chaber en la otra mano', de: ['Chober Chaber'], op: [['Escudo Guardián prismático (Prism Guardian)', { espiritu: 50 }], ['Foco Convocación de carroña (Carrion Call)', { inc: 25 }], ['Foco raro', {}]] },
    { hueco: 'Casco', ref: 'Raro con +2 a esbirros', de: ['casco'], op: [['Mirada lasciva (Leer Cast)', { inc: 50 }], ["Aullido del alfa (Alpha's Howl)", { espiritu: 60 }]] },
    { hueco: 'Armadura', ref: 'Rara con +59 de Espíritu', de: ['cuerpo'], op: [['Vis Mortis', { extra: 30 }], ['Amanecer envolvente (Enfolding Dawn)', { espiritu: 100 }], ['Manto de almas (Soul Mantle)', { espiritu: 75 }], ['Sacrosanto (Sacrosanctum)', { espiritu: 25, limite: 2 }]] },
    { hueco: 'Amuleto', ref: 'Raro con +3 a esbirros y +48 de Espíritu', de: ['amuleto'], op: [['Fijación de Yix (Fixation of Yix)', { vel: 15 }], ['Fusión de huesos (Bonemeld)', { nivel: 2 }]] },
    { hueco: 'Anillo', ref: 'Anillo del agarre eterno (Evergrasping Ring)', de: ['Evergrasping Ring'], op: [['Raro del Génesis: 30 % de daño y 9 % de velocidad', { inc: 30, vel: 9 }], ['Raro sin mejoras de esbirros', {}]] },
    { hueco: 'Cinturón', ref: 'Raro del Génesis con +2 a esbirros y 8 % de eficiencia', de: ['cinturón'], op: [['Raro sin mejoras de esbirros', {}]] },
    { hueco: 'Botas', ref: 'Huesos de Ullr (Bones of Ullr)', de: ['Huesos de Ullr'], op: [['Raras', {}]] }
  ],
  zoo: [
    { hueco: 'Mano principal', ref: 'El martillo de la fe + Dedos de árbol', de: ['El equilibrio de la Mórrigan'], op: [['Chober Chaber', { nivel: 2, espiritu: 50, arma: 105 }], ['Mazo raro de dos manos con 450 de daño medio', { arma: 270 }]] },
    { hueco: 'Casco', ref: 'Raro con +2 a esbirros', de: ['casco'], op: [['Mirada lasciva (Leer Cast)', { inc: 50 }], ["Aullido del alfa (Alpha's Howl)", { espiritu: 60 }]] },
    { hueco: 'Amuleto', ref: 'Raro con +3 a esbirros y +48 de Espíritu', de: ['amuleto'], op: [['Fijación de Yix (Fixation of Yix)', { vel: 15 }]] },
    { hueco: 'Anillo', ref: 'Anillo del agarre eterno (Evergrasping Ring)', de: ['Evergrasping Ring'], op: [['Raro del Génesis: 30 % de daño y 9 % de velocidad', { inc: 30, vel: 9 }]] },
    { hueco: 'Cinturón', ref: 'Raro del Génesis con +2 a esbirros y 8 % de eficiencia', de: ['cinturón'], op: [['Raro sin mejoras de esbirros', {}]] }
  ]
};
// Engarces: lo que aporta una copia de cada uno sobre la pieza sin engarzar. fis = parte física del daño del ejército
const RUNAS = {
  muertos: { fis: .5, quita: ['ídolos', 'Ídolo de Ralakesh', 'Runas de liderazgo'], lista: [
    ['Cetro', 'Primate Idol', { inc: 40 }, '40 % de daño de aliados'], ['Cetro', 'Ancient Rune of the Horde', { vel: 8 }, '8 % de velocidad de ataque y lanzamiento', 1], ['Cetro', 'Snake Idol', { vel: 10, solo: 'ataque' }, '10 % de velocidad de ataque de aliados'],
    ['Cetro', 'Rabbit Idol', { espiritu: 15 }, '15 % de Espíritu del cetro', 1], ['Cetro', 'Idol of the Pharisee', { incOrden: 60 }, '60 % de daño con órdenes', 1], ['Cetro', "Xipocado's Soul Core of Dominion", { incOrden: 40 }, '40 % de daño con órdenes', 1],
    ['Mazo', 'Greater Rune of Leadership', { extraFis: 10 }, '10 % del daño físico de esbirros como rayo adicional'], ['Mazo', 'Soul Core of Azcapa', { espiritu: 15 }, '+15 de Espíritu'],
    ['Casco', 'Idol of Ralakesh', { efi: 8 }, '8 % de eficiencia de reserva de esbirros', 1], ['Casco', "Atziri's Soul Core of Devotion", { pctEspiritu: 5 }, '1 % de Espíritu por objeto corrupto, contando cinco', 1], ['Armadura', 'Carved Majesty', { espiritu: 9 }, '+3 de Espíritu por ídolo engarzado, contando tres', 1]
  ] },
  zoo: { fis: .85, quita: ['Ídolo del adulador', 'Ídolo del primate', 'Ídolo de Ralakesh', 'Runas de liderazgo'], lista: [
    ['Cetro', 'Idol of the Sycophant', { extra: 20, solo: 'comp' }, '20 % del daño de compañeros como elemento al azar. Les quita 20 % de resistencias elementales', 1], ['Cetro', 'Hawk Idol', { vel: 12, solo: 'comp' }, '12 % de velocidad de ataque de compañeros', 1], ['Cetro', 'Primate Idol', { inc: 40 }, '40 % de daño de aliados'],
    ['Cetro', 'Rune of the Hunt', { inc: 30, solo: 'comp' }, '30 % de daño de compañeros', 1], ['Cetro', 'Ancient Rune of the Horde', { vel: 8 }, '8 % de velocidad de ataque y lanzamiento', 1],
    ['Mazo', 'Greater Rune of Leadership', { extraFis: 10 }, '10 % del daño físico de esbirros como rayo adicional'], ['Mazo', 'Perfect Iron Rune', { arma: 19, solo: 'comp' }, '20 % de daño físico del mazo, que prestas a tus compañeros'], ['Casco', 'Idol of Ralakesh', { efi: 8 }, '8 % de eficiencia de reserva de esbirros', 1]
  ] }
};
// Con Sabiduría de los maji se suma el efecto chamánico
RUNAS.maji = { fis: .5, quita: [...RUNAS.muertos.quita, 'Ídolo del adulador', 'Ídolo del adulador en lugar de uno del primate'], lista: [
  ['Cetro', 'Idol of the Sycophant', { extra: 20 }, 'Tus aliados ganan un 20 % del daño como caos adicional', 1],
  ...RUNAS.muertos.lista.map(r => r[1] === 'Greater Rune of Leadership' ? [r[0], r[1], { extraFis: 10, inc: 20 }, r[3] + ', y 20 % de daño de esbirros'] : r[1] === 'Carved Majesty' ? [r[0], r[1], { espiritu: 9, pctEspiritu: 5 }, r[3] + ', y 5 % de Espíritu', 1] : r[1] === 'Idol of the Pharisee' ? [r[0], r[1], { incOrden: 60, limite: 2, efi: -25 }, '60 % de daño con órdenes y +2 al límite de temporales, pero 25 % menos de eficiencia', 1] : r)
] };
const aporta = (x, fis, de) => Object.fromEntries(Object.entries(x).filter(([k]) => k !== 'solo').map(([k, n]) => [k === 'extraFis' ? 'extra' : k, [{ de, n: k === 'extraFis' ? n * fis : n, ...(x.solo ? { solo: x.solo } : {}) }]]));
function evalua(id) {
  const b = builds[id], r = JSON.parse(fs.readFileSync(path.join(__dirname, 'datos/res', id + '.json'), 'utf8')), G = M.grafo(b.clase, b.op || {}), p = b.perfil, seq = r.seq.map(String), N1 = b.N1 || 60, fin = seq.length;
  const S = k => { const s = {}; seq.slice(0, k).forEach(i => suma(s, G.st[G.ix[i]])); return s; };
  // Unciones: se ordenan por el daño total del ejército final; sin índice de daño, por la utilidad del árbol
  const enRuta = new Set(seq), Ud = M.utilidad({ ...p, wVida: 0, wRes: 0, wRev: 0, wDef: 0, wArea: .1 }, b.clase), con = (k, i) => suma(S(k), lee(G.N[i]));
  const fino = { ...b.equipo.final, fino: 1 }, total = i => calcula(fino, con(fin, i), p).total, unc = M.unciones(G, S(fin), Ud, enRuta, 12).map(x => ({ ...x, total: total(x.id) }));
  if (unc[0].total) unc.sort((x, y) => y.total - x.total);
  // Las que más protegen a los esbirros: lo que ganan en vida, resistencias y resurrección, sin contar el daño
  const Uv = M.utilidad({ ...p, wDef: 0 }, b.clase), dano = M.utilidad({ ...p, wDef: 0, wVida: 0, wRes: 0, wRev: 0 }, b.clase), aguante = M.unciones(G, S(fin), s => Uv(s) - dano(s), enRuta, 4);
  const u = unc[0], etapa = { campana: S(N1), mapas: con(85, u.id), final: con(fin, u.id) };
  const ejercito = Object.fromEntries(Object.entries(b.equipo).map(([e, q]) => [e, calcula(q, etapa[e], p)]));
  const ref = calcula(fino, etapa.final, p), base = ref.total, solo = ref.solo, sube = q => { const c = calcula(q, etapa.final, p); return base ? (c.total / base - 1) * 100 : 0; };
  const mejoras = base ? MEJORAS.map(([n, x]) => ({ n, v: sube(mezcla(fino, x)) })).filter(x => x.v > .4).sort((a, c) => c.v - a.v) : [];
  const tipo = Object.values(b.equipo.final.espiritu || {}).some(x => /Sylvan/.test(x.de)) ? 'zoo' : 'muertos';
  const huecos = base ? HUECOS[tipo].map(h => ({ hueco: h.hueco, ref: h.ref, op: h.op.map(([n, x]) => ({ n, v: sube(mezcla(quita(fino, h.de), Object.fromEntries(Object.entries(x).map(([k, v]) => [k, [{ de: n, n: v, ...(k === 'arma' && tipo === 'zoo' ? { solo: 'comp' } : {}) }]])))) })) })) : [];
  const L = RUNAS[b.maji ? 'maji' : tipo], pelado = quita(fino, L.quita), sinRunas = calcula(pelado, etapa.final, p).total;
  const runas = base ? L.lista.map(([hueco, en, x, t, limite]) => ({ hueco, en, t, limite, v: (calcula(mezcla(pelado, aporta(x, L.fis, en)), etapa.final, p).total / sinRunas - 1) * 100 })).sort((a, c) => c.v - a.v) : [];
  return { id, runas, clase: b.clase, op: b.op || {}, utiles: [...(b.obliga || []), ...(b.vale || [])], seq: r.seq, N1, S: { campana: S(N1), mapas: S(85), final: S(fin) }, uncion: u, unciones: unc.slice(0, 5), uncionesAguante: aguante, ejercito, mejoras, huecos, base, solo, tipo };
}
module.exports = { evalua };
if (require.main === module) { const l = process.argv[2] ? [process.argv[2]] : Object.keys(builds); for (const id of l) { const e = evalua(id), f = e.ejercito.final; console.log(`\n${id}: final ${Math.round(e.base / 1000)}k, solo ${Math.round(e.solo / 1000)}k, mapas ${Math.round(e.ejercito.mapas.total / 1000)}k, campaña ${Math.round(e.ejercito.campana.total / 1000)}k | nivel ${f.nivel} Espíritu ${f.espiritu} libre ${f.libre}`); console.log('  ' + f.filas.map(x => `${x.uds} ${x.es} (${Math.round((x.auto + x.orden) / (e.base || 1) * 100)} %)`).join(', ')); if (process.argv[2]) { console.log(e.mejoras.map(x => '  ' + x.n + ' → +' + x.v.toFixed(1) + ' %').join('\n')); e.huecos.forEach(h => console.log('  ' + h.hueco + ' [' + h.ref + ']: ' + h.op.map(o => o.n + ' ' + (o.v >= 0 ? '+' : '') + o.v.toFixed(0) + ' %').join(' · '))); } } }
