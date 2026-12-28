// Nombres oficiales en español a partir del nombre en inglés. Salen de datos/es/nombres.tsv, que escribe deriva-es.cjs con las páginas de poe2db.
const fs = require('fs'), path = require('path');
const mapa = Object.fromEntries(fs.readFileSync(path.join(__dirname, 'datos/es/nombres.tsv'), 'utf8').split('\n').filter(Boolean).map(l => l.split('\t')));
const clave = s => s.toLowerCase().replace(/['’,.]/g, '').replace(/\s+/g, ' ').trim(), plano = {}; for (const k in mapa) plano[clave(k)] = mapa[k];
module.exports = en => plano[clave(en)] || null;
module.exports.mapa = mapa;
if (require.main === module) for (const n of process.argv.slice(2).join(' ').split('|')) console.log(n, '→', module.exports(n));
