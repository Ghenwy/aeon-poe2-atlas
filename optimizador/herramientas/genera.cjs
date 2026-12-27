/* Prepara lo que el navegador necesita para calcular: el motor de las guías tal cual, lo que da cada pasiva y los ejércitos.
   Uso: node optimizador/herramientas/genera.cjs, después de generar las guías. Necesita guias/herramientas/datos: ver guias/LEEME.md */
const fs = require("fs"), path = require("path"), assert = require("assert");
const RAIZ = path.join(__dirname, "../.."), GUIAS = path.join(RAIZ, "guias/herramientas"), SALIDA = path.join(__dirname, "..");
const deGuias = (f) => require(path.join(GUIAS, f)), AVISO = "Generado por optimizador/herramientas/genera.cjs. No se edita a mano.";

/* ---------- El motor ---------- */
// Tropas y gemas salen de 50 MB de datos del juego: al navegador van solo las cifras que se consultan
const CON_TABLA = { "./tropas.cjs": "tropas", "./fuente-gemas.cjs": "gemas" }, ENTRADAS = ["./motor.cjs", "./atributos.cjs"];

function textoMotor() {
  const textos = new Map();
  (function sigue(modulos) {
    for (const m of modulos) {
      if (textos.has(m) || CON_TABLA[m]) continue;
      const texto = fs.readFileSync(path.join(GUIAS, m), "utf8").replace(/\r\n/g, "\n");
      textos.set(m, texto);
      sigue([...texto.matchAll(/require\('(\.\/[^']+)'\)/g)].map(([, n]) => n));
    }
  })(ENTRADAS);
  return `/* ${AVISO}
   El motor de guias/herramientas, sin cambiar una coma. arbol: lo que él lee de su archivo de datos. tablas: las cifras de tropas y gemas.
   Todo vive dentro de la función para poder llevarla entera a un hilo aparte. */
function Motor(arbol, tablas) {
  const __dirname = ".", hechos = {}, dado = (tabla, n, que) => { if (!tabla || !(n in tabla)) throw Error("Falta " + que + " en las tablas. Hay que volver a generar el optimizador"); return tabla[n]; };
  const conFunciones = ({ fijo, porNivel }, t) => ({ ...fijo, ...Object.fromEntries(Object.entries(porNivel).map(([k, tabla]) => [k, (n) => dado(tabla, n, t + "." + k + " a nivel " + n)])) });
  const propios = {
    fs: { readFileSync: () => JSON.stringify(arbol) }, path: { join: (...p) => p.join("/") },
    "./tropas.cjs": { TROPAS: Object.fromEntries(Object.entries(tablas.tropas).map(([t, u]) => [t, conFunciones(u, t)])) },
    "./fuente-gemas.cjs": (n) => dado(tablas.gemas, n, n),
  };
  const modulos = {
${[...textos].map(([m, texto]) => `// ---------- guias/herramientas/${m.slice(2)}\n${JSON.stringify(m)}(module, require) {\n${texto.trimEnd()}\n},`).join("\n")}
  };
  const require = (m) => propios[m] ?? hechos[m] ?? (modulos[m]((hechos[m] = { exports: {} }), require), (hechos[m] = hechos[m].exports));
  return { ...require("./motor.cjs"), ...require("./ejercito.cjs"), ...require("./atributos.cjs"), lee: require("./arbol.cjs").lee, DATOS: require("./arbol.cjs").DATOS };
}
if (typeof module !== "undefined") module.exports = Motor;
`;
}

/* Cambia cada función de las tablas por otra que apunta lo que devuelve. Después basta con hacer las cuentas para saber qué cifras hacen falta */
const corta = (x) => typeof x === "number" ? +x.toPrecision(9) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, corta(v)])) : x;
function apuntaTropas(TROPAS) {
  const vistas = {};
  for (const [t, u] of Object.entries(TROPAS)) for (const [k, f] of Object.entries(u)) if (typeof f === "function") u[k] = (n) => { const r = f(n); ((vistas[t] ??= {})[k] ??= {})[n] = corta(r); return r; };
  return (usadas) => Object.fromEntries([...usadas].sort().map((t) => [t, { fijo: Object.fromEntries(Object.entries(TROPAS[t]).filter(([, v]) => typeof v !== "function")), porNivel: vistas[t] || {} }]));
}

/* ---------- El árbol ---------- */
// Escritura española de los textos del juego: mayúscula inicial, coma decimal y espacio fijo antes de %
const cifra = (s) => (s[0].toUpperCase() + s.slice(1)).replace(/(\d)\.(\d)/g, "$1,$2").replace(/(\d) ?%/g, "$1\u00a0%");
// El dibujo ya está en guias/datos/arbol.js. Aquí va lo que falta para calcular y para reconocer cada pasiva en el juego
function arbol(dibujo) {
  const { DATOS, lee, limpia } = deGuias("arbol.cjs"), ES = deGuias("datos/es/arbol_sp.json"), N = DATOS.nodes, ids = Object.keys(dibujo.n);
  // Solo las líneas que el motor sabe leer, y las que suman atributos
  const cuenta = (stats) => (stats || []).flatMap((s) => limpia(s).split("\n")).filter((l) => Object.keys(lee({ txt: [l] })).length || /^\+\d+ to (?:Strength|Dexterity|Intelligence|all Attributes)/.test(l));
  const EMOCIONES = { Ire: "Ira", Guilt: "Culpa", Greed: "Codicia", Paranoia: "Paranoia", Envy: "Envidia", Disgust: "Disgusto", Despair: "Desesperación", Fear: "Miedo", Suffering: "Sufrimiento", Isolation: "Aislamiento", Ferocity: "Ferocidad", Contempt: "Desprecio", Melancholy: "Melancolía" };
  const emociones = Object.values(EMOCIONES), emocion = (x) => emociones.indexOf(EMOCIONES[x.replace(/^(?:Potent|Diluted|Concentrated)?Liquid/, "")]);
  const da = {}, recetas = {}, piden = {}, inicios = {};
  for (const id of ids) {
    const n = N[id], l = cuenta(n.stats);
    if (l.length) da[id] = l;
    if (n.recipe) recetas[id] = n.recipe.map(emocion);
    if (n.unlockConstraint) (piden[n.unlockConstraint.nodes.join()] ??= []).push(+id);
    for (const k of n.classStartIndex || []) inicios[k] = +id;
  }
  assert(Object.values(recetas).flat().every((i) => i >= 0), "Hay una emoción sin nombre en español");
  const clases = DATOS.classes.map((c, k) => ({
    en: c.name, es: ES.classes.find((x, i) => i === k).name, base: [c.base_str, c.base_dex, c.base_int], inicio: inicios[k],
    // Pasivas que en esta clase son otras: clave en el juego, nombre, texto, lo que da y si es notable. 2: lo es la de siempre y el cambio no dice nada
    cambios: Object.fromEntries(Object.entries(c.overridePairs || {}).filter(([i]) => dibujo.n[i]).map(([i, o]) => { const x = DATOS.skillOverrides[o], e = ES.skillOverrides[o]; return [i, [x.id, limpia(e.name).trim(), e.stats.flatMap((s) => limpia(s).split("\n")).map((s) => cifra(s.trim())).join("\n"), cuenta(x.stats), x.isNotable ? 1 : N[i].isNotable ? 2 : 0]]; })),
  }));
  const ascendencias = {}; DATOS.classes.forEach((c, k) => (c.ascendancies || []).forEach((a) => { if (a.name) ascendencias[a.id] = [ES.classes[k].ascendancies.find((x) => x.id === a.id).name, a.name, k]; }));
  const deAscendencia = Object.fromEntries(Object.values(N).filter((n) => ascendencias[n.ascendancyId] && n.id && n.isNotable).map((n) => [n.id, limpia(ES.nodes[n.skill].name).trim()]));
  // Las que dan puntos de pasivas, como las de la Rastreadora
  const conceden = Object.fromEntries(Object.values(N).filter((n) => n.grantedPassivePoints).map((n) => [n.id, n.grantedPassivePoints]));
  return { claves: ids.map((i) => N[i].id || "-").join(" "), da, recetas, emociones, piden, clases, ascendencias, deAscendencia, conceden };
}

/* ---------- Los ejércitos ---------- */
// Quien resuelve una ruta la guarda en su equipo, en datos/res. Aquí vale la publicada, que es la que tiene que salir en la página
function conRutasPublicadas(BUILDS, plan) {
  const deRes = Object.fromEntries(Object.keys(BUILDS).map((id) => [plan[id].arbol || id, BUILDS[id].ruta])), lee = fs.readFileSync;
  fs.readFileSync = (f, ...x) => { const seq = deRes[/datos[\\/]res[\\/](.+)\.json$/.exec(f)?.[1]]; return seq ? JSON.stringify({ seq }) : lee(f, ...x); };
}
function ejercitos(ventana) {
  const { TROPAS } = deGuias("tropas.cjs"), tablaTropas = apuntaTropas(TROPAS), M = deGuias("motor.cjs"), { calcula } = deGuias("ejercito.cjs"), { evalua } = deGuias("evalua.cjs");
  const plan = deGuias("plan-calculo.cjs").builds, C = deGuias("contenido.cjs"), { camino } = deGuias("ascendencia.cjs"), { DATOS } = deGuias("arbol.cjs"), gema = deGuias("fuente-gemas.cjs"), { TRAMOS, elige } = deGuias("equipo.cjs"), { atributos, dias, deTropa, NOMBRE } = deGuias("atributos.cjs"), { PROPIAS } = deGuias("textos/comun.cjs");
  const TRAMO = { campana: TRAMOS[3], mapas: TRAMOS[5], final: TRAMOS[6] }, usadas = new Set(), gemas = {}, builds = {};
  conRutasPublicadas(ventana.BUILDS, plan);
  for (const id of Object.values(C.clases).flatMap((c) => c.builds)) {
    const b = plan[id], t = C.builds[id], ev = evalua(id), publicada = ventana.BUILDS[id];
    assert.deepEqual(ev.seq, publicada.ruta, `${id}: comparte árbol con otra guía que lleva otra ruta`);
    assert.deepEqual(JSON.parse(JSON.stringify(b.equipo)), b.equipo, `${id}: el equipo lleva algo que no se puede guardar`);
    for (const q of Object.values(b.equipo)) for (const g of q.plan) usadas.add(g.t);
    // Hacer aquí las mismas cuentas que hará el navegador deja apuntadas las cifras de cada tropa
    for (const [e, p] of [["campana", { ...b.perfil, wDef: b.wDef1 ?? 0.3 }], ["mapas", b.perfil], ["final", b.perfil]]) { M.utilidad(b.equipo[e], p, b.clase)({}); if (b.equipo[e].plan.length) calcula(b.equipo[e], {}, b.perfil); }
    // Lo que se talla y se engarza en cada etapa, como en la ficha de la guía
    const deApoyo = (t.extras || t.gemas || []).filter((g) => !g.sueltos && !g.t), hasta = { campana: ev.N1, mapas: ev.N1 + 25, final: ev.seq.length };
    const pide = Object.fromEntries(Object.entries(TRAMO).map(([e, tramo]) => { const { plan: tropas, pide, da } = b.equipo[e]; return [e, {
      // Lo que da la ascendencia no se talla, así que no pide atributos
      habilidades: [...tropas.map((p) => deTropa(p.t)), ...deApoyo.filter((g) => !g.bajo).map((g) => g.g).filter((g) => !PROPIAS.includes(g))].filter(Boolean),
      asistencias: [...tropas.flatMap((p) => ((p.sop || []).length ? p.sop : elige(C.APOYO[p.t] || [], tramo))), ...deApoyo.flatMap((g) => elige((e === "campana" && g.baja) || g.aux || [], tramo))],
      equipo: { pide, da } }]; }));
    pide.campana.antes = dias(pide.campana.habilidades, b.equipo.campana, b.cambio);
    // Las guías sin ejército que calcular ponen todos sus nodos de atributo en uno
    const conCuenta = !!ev.base, todoA = conCuenta ? null : Object.keys(NOMBRE).find((k) => Object.values(publicada.elegir).every((n) => n === NOMBRE[k]));
    if (conCuenta) {
      const { nodo } = atributos(b.clase, Object.fromEntries(Object.entries(pide).map(([e, x]) => [e, { ...x, pasivas: ev.seq.slice(0, hasta[e]) }])));
      assert.deepEqual(Object.fromEntries(Object.entries(nodo).map(([i, k]) => [i, NOMBRE[k]])), publicada.elegir, `${id}: los atributos no salen como en su guía`);
      for (const n of Object.values(pide).flatMap((x) => [...x.habilidades, ...x.asistencias])) { const g = gema(n) || {}; gemas[n] = Object.fromEntries(["reqStr", "reqDex", "reqInt"].filter((k) => g[k]).map((k) => [k, g[k]])); }
    } else assert(todoA, `${id}: sus nodos de atributo no van todos al mismo`);
    const { clase, perfil, wDef1, N2, op, arbol } = b;
    // Los ocho puntos de ascendencia, en orden: clave en el juego, nombre, texto y si gasta punto. Las opciones que se eligen dentro de una pasiva no lo gastan
    const ascendencia = camino(t.asc, t.ascendencia.map((x) => x[0])).map((x) => [DATOS.nodes[x.id].id, x.es.trim(), x.txt.map((s) => cifra(s.replace(/<[^>]*>|[{}]/g, "").replace(/\\/g, ". ").replace(/\n/g, " "))).join(". "), x.notable ? 1 : 0, x.gratis ? 0 : 1]);
    builds[id] = { clase, perfil, op, wDef1, N1: ev.N1, N2: N2 || 110, arbol, equipo: b.equipo, ruta: ev.seq, uncion: ev.uncion.id, unciones: ev.unciones.map((x) => x.id), ascendencia, ...(conCuenta ? { pide } : { todoA }) };
    guardar(`datos/juego/${id}.js`, `// ${AVISO} El archivo del planificador de esta guía, con sus pasivas de ascendencia y sin las del árbol\n(window.JUEGO ??= {})[${JSON.stringify(id)}] = ${JSON.stringify(deArchivo(id, ev.seq.length))};\n`);
  }
  return { tablas: { tropas: tablaTropas(usadas), gemas }, builds };
}
function deArchivo(id, puntos) {
  const f = JSON.parse(fs.readFileSync(path.join(RAIZ, `guias/builds/${id}.build`), "utf8"));
  return { ...f, passives: f.passives.slice(puntos) };
}

const guardar = (f, texto) => { fs.mkdirSync(path.dirname(path.join(SALIDA, f)), { recursive: true }); fs.writeFileSync(path.join(SALIDA, f), texto); console.log(`${f} ${(texto.length / 1024).toFixed(0)} KB`); };
module.exports = { textoMotor };
if (require.main === module) {
  const ventana = {}, datos = path.join(RAIZ, "guias/datos");
  for (const f of fs.readdirSync(datos)) new Function("window", fs.readFileSync(path.join(datos, f), "utf8"))(ventana);
  fs.rmSync(path.join(SALIDA, "datos/juego"), { recursive: true, force: true });
  guardar("js/motor.js", textoMotor());
  guardar("datos/arbol.js", `// ${AVISO} Datos oficiales de GGG, 1.0.1\nwindow.PASIVAS = ${JSON.stringify(arbol(ventana.ARBOL))};\n`);
  guardar("datos/ejercitos.js", `// ${AVISO}\nwindow.EJERCITOS = ${JSON.stringify(ejercitos(ventana))};\n`);
}
