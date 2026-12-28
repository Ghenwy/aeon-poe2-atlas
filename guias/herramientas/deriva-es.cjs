// Saca de lo descargado de poe2db lo que leen las herramientas, y lo deja en datos/es, que sí está en Git: los nombres en español y el árbol en español.
//   node guias/herramientas/deriva-es.cjs
// Necesita en datos/es las páginas p_*.html y arbol_sp.json, que no están en Git. Después, git diff dice qué ha cambiado.
const fs = require('fs'), path = require('path'), D = path.join(__dirname, 'datos/es');
const limpio = s => s.replace(/&#39;|&#039;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();

// De cada enlace de las páginas, la dirección da el nombre en inglés y el texto, el nombre en español. Manda la primera vez que sale. Los que llevan a la misma página en otro idioma no son nombres
function nombres() {
  const mapa = {};
  for (const f of fs.readdirSync(D).filter(f => /^p_.*\.html$/.test(f)).sort()) {
    const h = fs.readFileSync(path.join(D, f), 'utf8'), re = /<a[^>]*href="(?:\/(?:sp|es)\/)?([^"#?]+)"[^>]*>([^<]{2,80})<\/a>/g; let m;
    while (m = re.exec(h)) { const en = limpio(decodeURIComponent(m[1]).replace(/_/g, ' ')), es = limpio(m[2]); if (!mapa[en] && es && !/^(?:https?:|\/)/.test(en)) mapa[en] = es; }
  }
  return Object.entries(mapa).map(par => par.join('\t') + '\n').join('');
}

// Del árbol, el nombre y los textos de cada pasiva y de cada cambio por clase, y los nombres de clases y ascendencias. Una pasiva por línea
function arbol() {
  const ES = JSON.parse(fs.readFileSync(path.join(D, 'arbol_sp.json'), 'utf8'));
  const lineas = o => Object.entries(o).map(([id, x]) => `${JSON.stringify(id)}:${JSON.stringify({ name: x.name, stats: x.stats })}`).join(',\n');
  const clases = ES.classes.map(c => ({ name: c.name, ascendancies: (c.ascendancies || []).map(a => ({ id: a.id, name: a.name })) }));
  return `{"classes":${JSON.stringify(clases)},\n"nodes":{\n${lineas(ES.nodes)}\n},\n"skillOverrides":{\n${lineas(ES.skillOverrides)}\n}}\n`;
}

module.exports = { nombres, arbol };
if (require.main === module) {
  // Las dos antes de escribir ninguna, y nunca para perder nombres: es que falta alguna de las páginas de antes
  const tablas = { 'nombres.tsv': nombres(), 'arbol.json': arbol() }, ingles = t => t.split('\n').map(l => l.split('\t')[0]), quedan = new Set(ingles(tablas['nombres.tsv'])), pierde = ingles(fs.readFileSync(path.join(D, 'nombres.tsv'), 'utf8')).filter(en => !quedan.has(en));
  if (pierde.length) throw Error(`Se perderían ${pierde.length} nombres, como ${pierde[0]}. Guarda en datos/es la página que falta o, si ya no están en el juego, quítalos antes de nombres.tsv`);
  for (const f in tablas) fs.writeFileSync(path.join(D, f), tablas[f]);
}
