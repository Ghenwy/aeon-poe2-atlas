// Precio de hoy de cada objeto que nombran las guías. Lo lee de poe.ninja y lo guarda en precios.json con su fecha y su liga.
//   node precios.cjs
// Solo pregunta por la liga softcore en curso. Entran los objetos cuyo nombre en inglés sale en estas herramientas: al añadir uno a una guía, entra solo.
const fs = require('fs'), path = require('path');
const API = 'https://poe.ninja/poe2/api/', ARCHIVO = path.join(__dirname, 'precios.json');
const UNICOS = ['UniqueWeapons', 'UniqueArmours', 'UniqueAccessories', 'UniqueJewels', 'UniqueCharms'], MONEDA = ['Runes', 'Idols', 'SoulCores', 'Abyss', 'LineageSupportGems', 'UncutGems', 'Verisium', 'Expedition'];

/* Lo que cuesta, en la moneda en que se paga: divinos, caos o exaltados. v: { div, caos, ex }, lo mismo en las tres */
const redondo = n => n < 10 ? String(Math.round(n * 10) / 10).replace('.', ',') : String(Math.round(n));
const varios = (n, uno, muchos) => n === '1' ? 'un orbe ' + uno : `${n} orbes ${muchos}`;
const cuesta = v => v.div >= .95 ? varios(redondo(v.div), 'divino', 'divinos') : v.caos >= .95 ? varios(String(Math.round(v.caos)), 'de caos', 'de caos') : v.ex >= 1.5 ? varios(String(Math.round(v.ex)), 'exaltado', 'exaltados') : 'un orbe exaltado o menos';

const nombrados = () => ['', 'clases', 'textos'].flatMap(d => fs.readdirSync(path.join(__dirname, d)).filter(f => f.endsWith('.cjs')).map(f => fs.readFileSync(path.join(__dirname, d, f), 'utf8'))).join('\n').replace(/\\'/g, "'");
async function baja() {
  const pide = async u => { const r = await fetch(API + u); if (!r.ok) throw Error(`poe.ninja responde ${r.status} en ${u}`); return r.json(); };
  const liga = (await pide('data/index-state')).economyLeagues.find(l => l.indexed && !l.hardcore).name, q = 'league=' + encodeURIComponent(liga), texto = nombrados(), objetos = {};
  const pon = (n, core, valor, extra) => { if (texto.includes(n)) objetos[n] = { div: +valor.toPrecision(3), caos: +(valor * core.rates.chaos).toPrecision(3), ex: +(valor * core.rates.exalted).toPrecision(3), ...extra }; };
  // Las copias mejoradas en la forja, Runeforged y Runemastered, no caen al suelo y cuestan otra cosa. nivel: el que piden las copias en venta
  for (const t of UNICOS) { const j = await pide(`economy/stash/current/item/overview?${q}&type=${t}`); for (const l of j.lines) if (!l.corrupted && !/^Rune(forged|mastered) /.test(l.baseType)) pon(l.name, j.core, l.primaryValue, { base: l.baseType, nivel: l.levelRequired, enVenta: l.listingCount }); }
  for (const t of MONEDA) { const j = await pide(`economy/exchange/current/overview?${q}&type=${t}`), n = Object.fromEntries(j.items.map(i => [i.id, i.name])); for (const l of j.lines) if (l.primaryValue) pon(n[l.id], j.core, l.primaryValue); }
  const hoy = new Date(), dos = n => String(n).padStart(2, '0');
  return { fuente: 'poe.ninja', liga, fecha: `${dos(hoy.getDate())}-${dos(hoy.getMonth() + 1)}-${hoy.getFullYear()}`, objetos: Object.fromEntries(Object.entries(objetos).sort(([a], [b]) => a < b ? -1 : 1)) };
}
module.exports = { cuesta, ARCHIVO };
// poe.ninja deja de enseñar a ratos lo que casi no se vende. Lo que ya se leyó ese mismo día se queda
const conLoDeHoy = p => { const a = fs.existsSync(ARCHIVO) ? JSON.parse(fs.readFileSync(ARCHIVO, 'utf8')) : {}; return a.fecha === p.fecha && a.liga === p.liga ? { ...p, objetos: Object.fromEntries(Object.entries({ ...a.objetos, ...p.objetos }).sort(([a], [b]) => a < b ? -1 : 1)) } : p; };
if (require.main === module) baja().then(conLoDeHoy).then(p => { fs.writeFileSync(ARCHIVO, JSON.stringify(p, null, 1) + '\n'); console.log(`${Object.keys(p.objetos).length} precios de ${p.liga}, ${p.fecha}`); });
