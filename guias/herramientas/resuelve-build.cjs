// node resuelve-build.cjs <build> [segundos] [semilla] [seguir]
// Escribe datos/res/<build>.json: ruta ordenada y unción. Solo sustituye un resultado anterior si lo mejora.
// Con "seguir" conserva los puntos de campaña ya resueltos y busca solo la parte final.
const fs = require('fs'), M = require('./motor.cjs'), { builds } = require('./plan-calculo.cjs'), { lee, suma } = require('./arbol.cjs');
const [, , id, segs = 40, semilla = 1, seguir] = process.argv, b = builds[id], G = M.grafo(b.clase, b.op || {}), p = b.perfil;
const fich = __dirname + `/datos/res/${id}.json`, guardado = () => fs.existsSync(fich) ? JSON.parse(fs.readFileSync(fich)) : null, prev = guardado();
// En campaña el equipo aporta mucho menos, así que las primeras pasivas se eligen con otro punto de partida
const p1 = { ...p, g: p.g * .35, sg: (p.sg || 0) * .5, eg: (p.eg || 0) * .2, gc: (p.gc || 0) * .2, lg: 0, wDef: b.wDef1 ?? .3 };
const U1 = M.utilidad(p1, b.clase), U2 = M.utilidad(p, b.clase), U2d = M.utilidad({ ...p, wVida: 0, wRes: 0, wRev: 0, wDef: 0, wArea: .1 }, b.clase), N1 = b.N1 || 60, N2 = b.N2 || 110;
const conecta = seq => { const I = new Set([G.raiz]), out = []; let q = seq.slice(), ch = true; while (ch) { ch = false; q = q.filter(i => { if (I.has(i)) return false; if (G.adj[i].some(j => I.has(j))) { I.add(i); out.push(i); ch = true; return false; } return true; }); } return out; };
const sumaDe = (seq, base = {}, st = G.st) => { const s = { ...base }; seq.forEach(i => suma(s, st[i])); return s; }, ids = seq => new Set(seq.map(i => String(G.ids[i])));

/* Campaña */
let s1, u1;
if (seguir && prev) { s1 = prev.seq.slice(0, N1).map(i => G.ix[String(i)]); u1 = U1(sumaDe(s1)); }
else { let fijos = (b.obliga || []).map(i => G.ix[i]); if (fijos.length) fijos = M.obliga(G, U1, fijos); const a = M.resuelve(G, N1, U1, { segs: segs * .35, semilla: +semilla, fijos }); s1 = conecta(M.orden(G, a.T, U1, conecta(fijos))); u1 = a.u; }

/* Final: el árbol y la unción se buscan juntos. La pasiva ungida deja de contar en el árbol. */
const cand = M.unciones(G, sumaDe(s1), U2d, ids(s1), 4); let mejor = null;
for (const c of cand) {
  const base = lee(G.N[c.id]), st = G.st.slice(); st[G.ix[c.id]] = null; const G2 = { ...G, st };
  const f = M.resuelve(G2, N2, U2, { segs: segs * (seguir ? 1 : .65) / cand.length, semilla: +semilla, fijos: s1, base });
  if (!mejor || f.u > mejor.u) mejor = { u: f.u, seq: M.orden(G2, f.T, U2, s1), uncion: c.id };
}
const o = { id, u1, u: mejor.u, seq: mejor.seq.map(i => +G.ids[i]), uncion: mejor.uncion };
fs.mkdirSync(__dirname + '/datos/res', { recursive: true });
const ya = guardado(); // se vuelve a leer: puede haber otra búsqueda de la misma build en marcha
if (!ya || ya.uncion === undefined || ya.u1 + ya.u < o.u1 + o.u - 1e-6) fs.writeFileSync(fich, JSON.stringify(o));
const g = x => Object.entries(x).filter(([, v]) => v).map(([k, v]) => k + Math.round(v)).join(' ');
console.log(`${id} ${semilla} U1=${u1.toFixed(3)} U=${mejor.u.toFixed(3)} | unción ${G.N[mejor.uncion].name} | ${g(sumaDe(mejor.seq))}`);
