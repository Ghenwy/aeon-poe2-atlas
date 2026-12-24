// node resuelve-build.cjs <build o árbol común> [segundos] [semilla] [seguir]
// Escribe datos/res/<nombre>.json: ruta ordenada y unción. Un árbol común busca lo mejor para todas las builds que lo comparten. Solo sustituye un resultado anterior si lo mejora.
// Con "seguir" conserva los puntos de campaña ya resueltos y busca solo la parte final.
const fs = require('fs'), M = require('./motor.cjs'), { builds, otras } = require('./plan-calculo.cjs'), { lee, suma } = require('./arbol.cjs');
const [, , id, segs = 40, semilla = 1, seguir] = process.argv, comparten = Object.values({ ...builds, ...otras }).filter(b => b.arbol === id), lista = comparten.length ? comparten : [builds[id]], b = lista[0], G = M.grafo(b.clase, b.op || {});
const media = f => { const U = lista.map(f); return U.length === 1 ? U[0] : s => { let t = 0; for (const u of U) t += u(s); return t / U.length; }; };
const fich = __dirname + `/datos/res/${id}.json`, guardado = () => fs.existsSync(fich) ? JSON.parse(fs.readFileSync(fich)) : null;
// Cada etapa se resuelve con su equipo y sus tropas: en campaña las pasivas valen otra cosa
const U1 = media(b => M.utilidad(b.equipo.campana, { ...b.perfil, wDef: b.wDef1 ?? .3 }, b.clase)), U2 = media(b => M.utilidad(b.equipo.final, b.perfil, b.clase)), U2d = media(b => M.utilidad(b.equipo.final, b.perfil, b.clase, true)), N1 = b.N1 || 60, N2 = b.N2 || 110;
const conecta = seq => { const I = new Set([G.raiz]), out = []; let q = seq.slice(), ch = true; while (ch) { ch = false; q = q.filter(i => { if (I.has(i)) return false; if ([...I].some(j => G.adj[j].includes(i))) { I.add(i); out.push(i); ch = true; return false; } return true; }); } return out; };
const sumaDe = (seq, base = {}, st = G.st) => { const s = { ...base }; seq.forEach(i => suma(s, st[i])); return s; }, ids = seq => new Set(seq.map(i => String(G.ids[i])));
// La nota de un resultado guardado se vuelve a calcular: si cambian el equipo o las tropas, la que se guardó ya no vale para comparar
const nota = r => { const seq = r.seq.map(i => G.ix[String(i)]); if (seq.includes(undefined) || seq.length < N2) return -1e9; const unge = lee(G.N[r.uncion]); return U1(sumaDe(seq.slice(0, N1))) + U2(sumaDe(seq, unge)); };
const prev = guardado();

/* Campaña */
let s1;
if (seguir && prev) s1 = prev.seq.slice(0, N1).map(i => G.ix[String(i)]);
else { let fijos = (b.obliga || []).map(i => G.ix[i]); if (fijos.length) fijos = M.obliga(G, U1, fijos); const a = M.resuelve(G, N1, U1, { segs: segs * .35, semilla: +semilla, fijos }); s1 = conecta(M.orden(G, a.T, U1, conecta(fijos))); }

/* Final: el árbol y la unción se buscan juntos. La pasiva ungida deja de contar en el árbol. */
const cand = M.unciones(G, sumaDe(s1), U2d, ids(s1), 4); let mejor = null;
for (const c of cand) {
  const base = lee(G.N[c.id]), st = G.st.slice(); st[G.ix[c.id]] = null; const G2 = { ...G, st };
  const f = M.resuelve(G2, N2, U2, { segs: segs * (seguir ? 1 : .65) / cand.length, semilla: +semilla, fijos: s1, base });
  if (!mejor || f.u > mejor.u) mejor = { u: f.u, seq: M.orden(G2, f.T, U2, s1), uncion: c.id };
}
const o = { id, seq: mejor.seq.map(i => +G.ids[i]), uncion: mejor.uncion }, n = nota(o);
fs.mkdirSync(__dirname + '/datos/res', { recursive: true });
const ya = guardado(); // se vuelve a leer: puede haber otra búsqueda de la misma build en marcha
if (!ya || nota(ya) < n - 1e-6) fs.writeFileSync(fich, JSON.stringify(o));
const g = x => Object.entries(x).filter(([, v]) => v).map(([k, v]) => k + Math.round(v)).join(' ');
console.log(`${id} ${semilla} nota ${n.toFixed(3)}${ya ? ' (antes ' + nota(ya).toFixed(3) + ')' : ''} | unción ${G.N[mejor.uncion].name} | ${g(sumaDe(mejor.seq))}`);
