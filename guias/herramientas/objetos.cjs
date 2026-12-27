// Fichas de los objetos que recomiendan las guías: con qué base caen, qué nivel piden, qué modificadores traen según su nivel de objeto y cuánto cuestan.
// Únicos, bases, modificadores y engarces salen de Path of Building; los nombres en español, de poe2db; los precios, de precios.json, que escribe precios.cjs.
const fs = require('fs'), path = require('path'), L = require('./lua.cjs'), nom = require('./nombres.cjs'), { cuesta } = require('./precios.cjs'), PRECIOS = require('./precios.json');
const POB = path.join(__dirname, 'datos/pob'), lee = f => fs.readFileSync(path.join(POB, f), 'utf8'), tabla = f => { const s = lee(f); return L(s, s.indexOf('return') + 6).v; }, archivos = d => fs.readdirSync(path.join(POB, d)).filter(f => f.endsWith('.lua')).map(f => d + '/' + f);

const TITULOS = Object.fromEntries(fs.readFileSync(path.join(__dirname, 'datos/es/titulos.tsv'), 'utf8').split('\n').filter(Boolean).map(l => l.split('\t')));
const titulo = en => TITULOS[en.replace(/['’,]/g, '').replace(/ /g, '_')] || nom(en), may = s => s[0].toUpperCase() + s.slice(1);
const nombre = en => { const t = titulo(en); if (!t) throw Error(`Falta el nombre en español de ${en}: añade su página con titulos.sh`); return may(t); };

// Armadura, evasión, escudo de energía y barrera rúnica de una pieza. deUnico: una base que solo existe para un único
const PROTEGE = (A = 0, V = 0, E = 0, B = 0) => ({ A, V, E, B });
const BASES = {}; for (const f of archivos('bases')) for (const b of Object.values(L.all(lee(f), 'itemBases'))) BASES[b.name] ||= { tipo: b.type, clase: b.subType, nivel: (b.req || {}).level || 1, fuerza: (b.req || {}).str || 0, protege: PROTEGE((b.armour || {}).Armour, (b.armour || {}).Evasion, (b.armour || {}).EnergyShield, (b.armour || {}).Ward), ...(b.hidden ? { deUnico: 1 } : {}) };
/* Un único: nombre, base, una línea por versión y sus modificadores. Las líneas que solo valen para una versión llevan su número delante, y manda la última.
   Restricción de hierro cambió de base en la 1.0: un filtro escrito a mano seguía buscando la antigua */
const UNICOS = {}, media = x => x ? x.match(/\d+/g).slice(0, 2).reduce((s, n) => s + n / 2, 0) : 0; // refuerza: cuánto sube el propio único lo que protege su base, a media tirada
for (const f of archivos('uniques')) for (const [, t] of lee(f).matchAll(/\[\[\n([\s\S]*?)\]\]/g)) {
  const [en, ...l] = t.trim().split('\n'), v = String(l.filter(x => /^Version: /.test(x)).length), vale = x => { const m = x.match(/^\{version:([\d,]+)\}/); return !m || m[1].split(',').includes(v); }, limpio = x => x.replace(/^(\{[^}]*\})+/, '');
  const base = l.filter(vale).map(limpio).find(x => BASES[x]), pide = l.map(x => x.match(/^(?:Requires Level |LevelReq: )(\d+)/)).find(Boolean); if (base) UNICOS[en] = { en, base, esbirros: l.filter(vale).some(x => /\{tags:[^}]*\bminion\b/.test(x)), nivel: Math.max(BASES[base].nivel, pide ? +pide[1] : 1), refuerza: media(l.filter(vale).map(limpio).find(x => /^\(\d+-\d+\)% increased (Armour|Evasion|Energy)/.test(x))) };
}
const precio = en => { const p = PRECIOS.objetos[en]; return p ? { div: p.div, texto: cuesta(p) } : null; };
// Una suma de precios en divinos, en la moneda en que se paga. El cambio es el del día de la lista
const CAMBIO = PRECIOS.objetos['Chober Chaber'], enMoneda = div => ({ div, texto: cuesta({ div, caos: div * CAMBIO.caos / CAMBIO.div, ex: div * CAMBIO.ex / CAMBIO.div }) });
function unico(en) {
  const u = UNICOS[en]; if (!u) throw Error(`${en} no está entre los únicos de Path of Building`); const baseEs = nombre(u.base), t = nombre(en), p = PRECIOS.objetos[en];
  // La página de un único se titula con su nombre y el de su base, que a veces está traducida de otra manera. nivelVenta: el que piden las copias en venta, si es bastante más alto
  const es = t.endsWith(' ' + baseEs) ? t.slice(0, -baseEs.length - 1) : t.startsWith(en) ? en : t.replace(/ [A-ZÁÉÍÓÚ][^A-ZÁÉÍÓÚ]*$/, '');
  return { ...u, es, baseEs, ...(p && p.nivel >= u.nivel + 5 ? { nivelVenta: p.nivel } : {}), precio: precio(en) };
}

/* La forja de runas: en qué base se convierte un único, cuánto verisium pide y con qué emblema. Las recetas, de poe2db.tw/us/Runeforging, leídas el 27-12-2026. Solo están los que lleva alguna guía y salen a cuenta.
   desde: el nivel en que la guía lo cuenta forjado. El yunque se abre al final del acto 4, y los Huesos de Ullr esperan a mapas porque piden siete veces más verisium */
const FORJA = { 'Enfolding Dawn': ['Runemastered Pilgrim Vestments', 230, "Medved's Crest of the Circle", 53], 'The Hollow Mask': ['Runemastered Hewn Mask', 330, "Vorana's Crest of the Scythe", 53], 'Bones of Ullr': ['Runemastered Lattice Sandals', 1690, "Vorana's Crest of the Scythe", 65] };
const forja = en => { if (!FORJA[en]) return null; const [base, verisium, emblema, desde] = FORJA[en], p = PRECIOS.objetos; return { desde, protege: BASES[base].protege, fuerza: BASES[base].fuerza, verisium, emblema: nombre(emblema), precio: enMoneda(p.Verisium.div * verisium + p[emblema].div) }; };

/* Un arma que se forja más de una vez: cada paso, con la base que sale, su verisium, su emblema y el nivel que pide. Las mismas recetas. hacerla: la única sin forjar y todos los pasos hasta ese */
const FORJA_ARMA = { "Tyranny's Grip": [['Runeforged Ironhead Spear', 225, "Medved's Crest of the Circle", 38], ['Runemastered Ironhead Spear', 860, "Vorana's Crest of the Scythe", 55]] };
const hacerla = (en, pasos = 2) => { const p = PRECIOS.objetos, l = FORJA_ARMA[en].slice(0, pasos); return enMoneda(l.reduce((s, [, v, e]) => s + p.Verisium.div * v + p[e].div, p[en].div)); };

const RUNAS = tabla('ModRunes.lua');
// Runa, ídolo o núcleo. nivel: el que pide para engarzarlo. limite: solo cabe uno en todo el equipo
const engarce = en => { const r = RUNAS[en]; if (!r) throw Error(`${en} no está entre las runas de Path of Building`); const l = Object.values(r); return { en, es: nombre(en), nivel: Math.max(1, ...l.map(x => x.levelReq || 0)), ...(l.some(x => x.limit === 1) ? { limite: 1 } : {}), precio: precio(en) }; };

/* ---------- Modificadores ---------- */
const MODS = Object.entries(tabla('ModItem.lua')).map(([id, m]) => ({ id, ...m })), ANILLO = 'ring genesis_tree_minion', CINTURON = 'belt genesis_tree_minion';
// donde: las etiquetas de la pieza. Manda la primera del modificador que ella tenga: un anillo del Génesis no saca los que llevan un 0 en «ring»
const pesa = (m, donde) => { const i = Object.keys(m.weightKey || {}).find(i => donde.split(' ').includes(m.weightKey[i])); return m.weightVal[i] > 0; };
const cifras = m => { const [, a, b] = m[1].match(/\(?(\d+)(?:-(\d+)\))?/); return [+a, +(b || a)]; };
// Escalones de un modificador en un tipo de pieza: [{ o: nivel de objeto desde el que sale, a, b: entre qué cifras cae, afijo }]
const escalones = (donde, grupo) => MODS.filter(m => m.group === grupo && (pesa(m, donde) || donde === m.id)).map(m => { const [a, b] = cifras(m); return { o: m.level, a, b, afijo: m.affix, tipo: m.type === 'Prefix' ? 'prefijo' : 'sufijo' }; }).sort((x, y) => x.o - y.o);
const NIVEL = 'GlobalIncreaseMinionSpellSkillGemLevel', MELEE = 'GlobalIncreaseMeleeSkillGemLevel', EFICIENCIA = 'GenesisTreeBeltMinionReservationEfficiencyCrafted', cada = f => r => f(r.a === r.b ? r.a : `${r.a} a ${r.b}`), nivelDe = cada(n => `+${n} a esbirros`);
/* Qué se busca en cada pieza rara: la clave es la del equipo de referencia de equipo.cjs. Un cetro ya trae 100 de Espíritu, así que lo que pasa de ahí es el tanto por ciento */
const BUSCA = {
  Offhand1: { nivel: [escalones('sceptre', NIVEL + 'Weapon'), nivelDe], espiritu: [escalones('sceptre', 'LocalIncreasedSpiritPercent'), cada(n => `${n} % de Espíritu`), n => n - 100], inc: [escalones('sceptre', 'AlliesInPresenceAllDamage'), cada(n => `${n} % de daño de aliados`)], vel: [escalones('sceptre', 'AlliesInPresenceIncreasedAttackSpeed'), cada(n => `${n} % de velocidad de ataque de aliados`)] },
  Helm1: { nivel: [escalones('helmet', NIVEL), nivelDe] },
  Amulet1: { nivel: [escalones('amulet', NIVEL), nivelDe], espiritu: [escalones('amulet', 'BaseSpirit'), cada(n => `${n} de Espíritu`)] },
  BodyArmour1: { espiritu: [escalones('body_armour', 'BaseSpirit'), cada(n => `${n} de Espíritu`)] },
  // Solo para la gema que lleva las etiquetas de esbirro y de cuerpo a cuerpo. No son huecos del inventario: quien los busca lo dice en su ficha, con mods
  Talismán: { cuerpo: [escalones('two_hand_weapon', MELEE + 'Weapon'), cada(n => `+${n} a cuerpo a cuerpo`)] }, Guantes: { cuerpo: [escalones('gloves', MELEE), cada(n => `+${n} a cuerpo a cuerpo`)] },
  Belt1: { nivel: [escalones(CINTURON, NIVEL), nivelDe], efi: [escalones(EFICIENCIA, 'MinionReservationEfficiency'), cada(n => `${n} % de eficiencia de reserva`)] },
  Ring: { inc: [escalones(ANILLO, 'MinionDamage'), cada(n => `${n} % de daño de esbirros`)], vel: [escalones(ANILLO, 'MinionAttackSpeedAndCastSpeed'), cada(n => `${n} % de velocidad de esbirros`)], crit: [escalones(ANILLO, 'MinionCriticalStrikeChanceIncrease'), cada(n => `${n} % de probabilidad de crítico`)], danoCrit: [escalones(ANILLO, 'MinionCriticalStrikeMultiplier'), cada(n => `${n} % de daño crítico`)] }
};
for (const [h, x] of Object.entries(BUSCA)) for (const [k, [l]] of Object.entries(x)) if (!l.length) throw Error(`No hay modificadores de ${k} en ${h}`);
const deHueco = inv => BUSCA[inv.replace(/^(Ring)\d$/, '$1')] || {}, ficha = (k, [, texto], e) => ({ k, t: texto(e), o: e.o, a: e.a, b: e.b, afijo: e.afijo });
// El modificador que da esa cifra, o el primero que llega a ella
const pideCifra = (inv, k, n) => { const x = deHueco(inv)[k], v = x && x[2] ? x[2](n) : n, e = x && x[0].find(e => e.b >= v); if (!e) throw Error(`Ningún modificador de ${inv} da ${k} ${n}`); return ficha(k, x, e); };
// El mejor que puede traer una pieza de ese nivel de objeto
const mejor = (inv, k, objeto) => { const x = deHueco(inv)[k], e = x && x[0].filter(e => e.o <= objeto).pop(); return e ? ficha(k, x, e) : null; };
const claves = inv => Object.keys(deHueco(inv));
/* La tabla de modificadores de la página de objetos: [pieza, qué da, prefijo o sufijo, [[cifra, nivel de objeto desde el que sale]]] */
const TABLA = [
  ['Cetro', 'Niveles de esbirros', 'Offhand1', 'nivel'], ['Cetro', 'Espíritu aumentado', 'Offhand1', 'espiritu', ' %'], ['Cetro', 'Daño de aliados', 'Offhand1', 'inc', ' %'], ['Cetro', 'Velocidad de ataque de aliados', 'Offhand1', 'vel', ' %'], ['Cetro', 'Vida de esbirros', escalones('sceptre', 'MinionLife'), 0, ' %'],
  ['Casco', 'Niveles de esbirros', 'Helm1', 'nivel'], ['Amuleto', 'Niveles de esbirros', 'Amulet1', 'nivel'], ['Amuleto', 'Espíritu', 'Amulet1', 'espiritu', ''], ['Armadura', 'Espíritu', 'BodyArmour1', 'espiritu', ''],
  ['Cinturón del Génesis', 'Niveles de esbirros', 'Belt1', 'nivel'], ['Cinturón del Génesis', 'Eficiencia de reserva, fabricada en el Árbol', 'Belt1', 'efi', ' %'], ['Cinturón del Génesis', 'Daño con órdenes', escalones(CINTURON, 'MinionCommandSkillDamage'), 0, ' %'],
  ['Anillo del Génesis', 'Daño de esbirros', 'Ring', 'inc', ' %'], ['Anillo del Génesis', 'Velocidad de esbirros', 'Ring', 'vel', ' %'], ['Anillo del Génesis', 'Probabilidad de crítico', 'Ring', 'crit', ' %'], ['Anillo del Génesis', 'Daño crítico', 'Ring', 'danoCrit', ' %']
].map(([pieza, que, de, k, unidad]) => { const l = typeof de === 'string' ? BUSCA[de][k][0] : de; return [pieza, que, l[0].tipo, l.map(e => [unidad === undefined ? '+' + e.a : (e.a === e.b ? e.a : e.a + ' a ' + e.b) + unidad, e.o])]; });
module.exports = { hacerla, PRECIOS, BASES, MODS, pesa, TABLA, nombre, precio, enMoneda, unico, forja, engarce, pideCifra, mejor, claves, tramos: (inv, k) => deHueco(inv)[k][0].map(e => ficha(k, deHueco(inv)[k], e)) };
if (require.main === module) for (const n of process.argv.slice(2)) console.log(UNICOS[n] ? unico(n) : engarce(n));
