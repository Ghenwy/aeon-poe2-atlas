// Nombres oficiales en español (poe2db, idioma sp) a partir del nombre en inglés.
const fs = require('fs'), path = require('path'), D = path.join(__dirname, 'datos/es');
const limpio = s => s.replace(/&#39;|&#039;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
const mapa = {};
for (const f of fs.readdirSync(D).filter(f => /^p_.*\.html$/.test(f))) {
  const h = fs.readFileSync(path.join(D, f), 'utf8'), re = /<a[^>]*href="(?:\/sp\/)?([^"#?]+)"[^>]*>([^<]{2,80})<\/a>/g; let m;
  while (m = re.exec(h)) { const en = limpio(decodeURIComponent(m[1]).replace(/_/g, ' ')), es = limpio(m[2]); if (!mapa[en] && es && !/^https?:/.test(en)) mapa[en] = es; }
}
const clave = s => s.toLowerCase().replace(/['’,.]/g, '').replace(/\s+/g, ' ').trim(), plano = {}; for (const k in mapa) plano[clave(k)] = mapa[k];
module.exports = en => plano[clave(en)] || null;
module.exports.mapa = mapa;
if (require.main === module) for (const n of process.argv.slice(2).join(' ').split('|')) console.log(n, '→', module.exports(n));
