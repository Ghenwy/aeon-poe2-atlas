// Busca el mejor conjunto conectado de pasivas para una build y el orden de compra.
const { grafo, suma, lee } = require('./arbol.cjs'), { prepara, JOYA } = require('./ejercito.cjs'); const L = Math.log;
/* Qué defensa tuya cuenta en cada clase. En casi todas, el escudo de energía: sus pasivas están al lado de las de esbirros, así que es lo que menos ejército cuesta y lo que más te protege (lo mide defensa.cjs).
   La Cazadora es la excepción: sus compañeros están junto a la evasión, y para llegar al escudo cruza media rueda. Sombra, Monje y Duelista, sin estudiar a fondo, reparten a medias */
const escudo = s => s.He || 0, DEFENSA = { Witch: escudo, Sorceress: escudo, Druid: escudo, Warrior: escudo, Mercenary: escudo, Ranger: escudo, Huntress: s => s.Hv || 0, Monk: s => .6 * ((s.He || 0) + (s.Hv || 0)), Shadow: s => .6 * ((s.He || 0) + (s.Hv || 0)), Duelist: s => .6 * ((s.Ha || 0) + (s.Hv || 0)) };
/* Utilidad de una suma de pasivas, en logaritmos: 0,01 equivale a un 1 % más. La mitad del daño es lo que mata andando y la otra mitad, lo que hace contra un jefe.
   b: equipo y plan de una etapa. p: { wVida, wRes, wRev, wArea, wDef } pesan el aguante de los esbirros, su área y tu defensa; soloDano los quita */
function utilidad(b, p, clase, soloDano = false) {
  const def = DEFENSA[clase], f = b.plan.length ? prepara({ ...b, fino: 1 }, p) : suelta(p), k = p.comp || 0, wV = soloDano ? 0 : p.wVida ?? .22, wR = soloDano ? 0 : p.wRes ?? 1, wv = soloDano ? 0 : p.wRev ?? .1, wA = soloDano ? .1 : p.wArea ?? .25, wD = soloDano ? 0 : p.wDef ?? .35;
  const vida = (b.vida || []).reduce((t, x) => t + x.n, 0);
  return s => { const r = f(s), J = Math.min(JOYA.tope, s.J || 0);
    return .5 * L(r.andando) + .5 * L(r.jefe) + wV * (L(1 + (vida + (s.L || 0) + k * (s.Kl || 0)) / 100) + (s.G && !b.gigante ? L(1.2) : 0)) + wR * (.003 * Math.min(40, (s.Re || 0) + (p.joyaCrit ? 0 : 7) * J + k * (s.Kr || 0)) + .006 * (s.Rm || 0) + .0025 * (s.Df || 0)) + wv * L(1 + (s.R || 0) / 100)
      + wA * L(1 + ((s.A || 0) + k * (s.Ka || 0)) / 100) + .05 * L(1 + (s.C || 0) / 100) + .02 * L(1 + (s.P || 0) / 100) + wD * L(1 + (def(s) + (k ? s.Hk || 0 : 0)) / 200) + (soloDano ? 0 : .25 * L(1 + (s.Vi || 0) / 100)); };
}
// Builds sin ejército que calcular, como la del Escudero: se valora cada pasiva a partir de lo que ya aporta el equipo (g, sg y eg)
const suelta = p => s => { const J = Math.min(JOYA.tope, s.J || 0), k = p.comp || 0, x = (1 + (p.g + (s.D || 0) + JOYA.inc * J + k * (s.Kd || 0) + (p.fuerza || 0) * (5 * (s.At || 0) + (s.Fu || 0))) / 100) * (1 + ((p.sg || 0) + (s.S || 0) + JOYA.vel * J + (s.Sa || 0) - (s.Sam || 0) + k * (s.Ks || 0)) / 100) * (1 + k * (s.Kx || 0) / 100) * Math.pow((1 + ((p.eg || 0) + (s.E || 0) - (s.Em || 0) + k * (s.Ke || 0)) / 100) * (1 + ((s.Sp || 0) + 100 * (s.Spf || 0) / (p.espiritu || 300)) / 100), p.wEsp ?? 1); return { andando: x, jefe: x }; };
function caminos(G, dentro, isV, dist, par, tope, heap) {
  const n = G.ids.length; dist.fill(1e9); heap.length = 0;
  const push = (d, i) => { heap.push([d, i]); let c = heap.length - 1; while (c) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; } };
  const pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let c = 0; for (;;) { let a = 2 * c + 1, b = a + 1, m = c; if (a < heap.length && heap[a][0] < heap[m][0]) m = a; if (b < heap.length && heap[b][0] < heap[m][0]) m = b; if (m === c) break;[heap[m], heap[c]] = [heap[c], heap[m]]; c = m; } } return r; };
  for (let i = 0; i < n; i++) if (dentro[i]) { dist[i] = 0; par[i] = -1; push(0, i); }
  while (heap.length) { const [d, i] = pop(); if (d > dist[i] + 1e-12 || d > tope) continue; for (const j of G.adj[i]) if (!dentro[j]) { const nd = d + (isV[j] ? .8 : 1); if (nd < dist[j] - 1e-12) { dist[j] = nd; par[j] = i; push(nd, j); } } }
}
// base: lo que ya se tiene sin gastar puntos, como la unción del amuleto
function resuelve(G, N, U, { semilla = 1, fijos = [], segs = 15, base = {} } = {}) {
  let sd = semilla; const azar = () => { sd = (sd * 1664525 + 1013904223) % 4294967296; return sd / 4294967296; };
  const n = G.ids.length, dist = new Float64Array(n), par = new Int32Array(n), val = [], heap = []; const u00 = U(base);
  for (let i = 0; i < n; i++) if (G.st[i] && U(suma({ ...base }, G.st[i])) > u00 + 1e-9) val.push(i); const isV = new Uint8Array(n); val.forEach(i => isV[i] = 1);
  function crece(T, sum, cnt, ruido) { for (;;) { const queda = N - cnt; if (queda <= 0) break; caminos(G, T, isV, dist, par, queda, heap);
      const u0 = U(sum); let mejor = null, br = 0; for (const v of val) if (!T[v] && dist[v] < 1e8) { const p = []; let x = v; const s = Object.assign({}, sum); while (x >= 0 && !T[x]) { p.push(x); suma(s, G.st[x]); x = par[x]; } if (p.length > queda) continue; const r = (U(s) - u0) / p.length * (1 + ruido * (azar() - .5)); if (r > br) { br = r; mejor = [p, s]; } }
      if (!mejor) break; mejor[0].forEach(i => T[i] = 1); cnt += mejor[0].length; for (const k in mejor[1]) sum[k] = mejor[1][k]; } return cnt; }
  const fx = new Set([G.raiz, ...fijos]); let T = new Uint8Array(n), S = { ...base }, C = fijos.length; T[G.raiz] = 1; fijos.forEach(i => { T[i] = 1; suma(S, G.st[i]); }); C = crece(T, S, C, 0);
  let best = { T: T.slice(), S: { ...S }, C, u: U(S) }, cur = best; const t0 = Date.now(); let it = 0;
  while (Date.now() - t0 < segs * 1000) { it++; const I = cur.T.slice(), mem = []; for (let i = 0; i < n; i++) if (I[i] && !fx.has(i)) mem.push(i); if (!mem.length) break;
    const k = 1 + Math.floor(azar() * Math.min(9, mem.length)), q = [mem[Math.floor(azar() * mem.length)]], vis = new Set(q); while (q.length && vis.size < k * 2) { const x = q.shift(); for (const j of G.adj[x]) if (I[j] && !fx.has(j) && !vis.has(j)) { vis.add(j); q.push(j); } } vis.forEach(i => I[i] = 0);
    const ok = new Uint8Array(n), st = [G.raiz]; ok[G.raiz] = 1; while (st.length) { const x = st.pop(); for (const j of G.adj[x]) if (I[j] && !ok[j]) { ok[j] = 1; st.push(j); } } for (let i = 0; i < n; i++) if (I[i] && !ok[i]) I[i] = 0;
    let ch = true; while (ch) { ch = false; for (let i = 0; i < n; i++) if (I[i] && !fx.has(i) && !isV[i]) { let d = 0; for (const j of G.adj[i]) if (I[j]) d++; if (G.entra[i].some(j => I[j])) d++; if (d <= 1) { I[i] = 0; ch = true; } } }
    const s = { ...base }; let c = 0; for (let i = 0; i < n; i++) if (I[i] && i !== G.raiz) { c++; suma(s, G.st[i]); } c = crece(I, s, c, azar() < .5 ? .25 : .6); const u = U(s);
    if (u > cur.u - 1e-9 || azar() < Math.exp((u - cur.u) / .012)) cur = { T: I, S: s, C: c, u }; if (u > best.u + 1e-9) best = { T: I.slice(), S: { ...s }, C: c, u }; }
  best.it = it; return best;
}
// Une al inicio las pasivas obligatorias por el camino que más aporta
function obliga(G, U, nodos) { const n = G.ids.length, T = new Uint8Array(n), dist = new Float64Array(n), par = new Int32Array(n), isV = new Uint8Array(n), seq = []; T[G.raiz] = 1; for (let i = 0; i < n; i++) if (G.st[i] && U(suma({}, G.st[i])) > U({}) + 1e-9) isV[i] = 1; const faltan = new Set(nodos); while (faltan.size) { caminos(G, T, isV, dist, par, 1e6, []); let v = null; for (const x of faltan) if (v === null || dist[x] < dist[v]) v = x; const p = []; let x = v; while (!T[x]) { p.push(x); x = par[x]; } p.reverse().forEach(i => { T[i] = 1; seq.push(i); faltan.delete(i); }); faltan.delete(v); } return seq; }
// Orden de compra: siempre el siguiente tramo con más valor por punto
function orden(G, T, U, inicio = []) { const n = G.ids.length, I = new Uint8Array(n), seq = [], sum = {}; I[G.raiz] = 1; inicio.forEach(i => { I[i] = 1; seq.push(i); suma(sum, G.st[i]); }); let tot = 0; for (let i = 0; i < n; i++) if (T[i]) tot++;
  while (seq.length < tot - 1) { const par = new Int32Array(n).fill(-2), q = []; for (let i = 0; i < n; i++) if (I[i]) { par[i] = -1; q.push(i); } for (let h = 0; h < q.length; h++) for (const j of G.adj[q[h]]) if (T[j] && par[j] === -2) { par[j] = q[h]; q.push(j); } let best = null, br = -1e9; const u0 = U(sum); for (let v = 0; v < n; v++) if (T[v] && !I[v] && par[v] !== -2) { const p = []; let x = v; const s = { ...sum }; while (!I[x]) { p.push(x); suma(s, G.st[x]); x = par[x]; } const r = (U(s) - u0) / p.length + 1e-9 / p.length; if (r > br) { br = r; best = p; } } if (!best) break; best.reverse().forEach(i => { I[i] = 1; seq.push(i); suma(sum, G.st[i]); }); } return seq; }
// Notables que se pueden poner en el amuleto y no están ya en la ruta, de más a menos valor
function unciones(G, S, U, enRuta, max = 8) { const u0 = U(S), out = []; for (const id in G.N) { const n = G.N[id]; if (!n.recipe || n.ascendancyId || n.unlockConstraint || enRuta.has(id)) continue; const s = lee(n); if (!Object.keys(s).length) continue; out.push({ id: +id, nombre: n.name, v: U(suma({ ...S }, s)) - u0 }); } return out.sort((a, b) => b.v - a.v).slice(0, max); }
module.exports = { grafo, suma, utilidad, resuelve, obliga, orden, unciones };
