/* Junta el árbol que dibujan las guías (guias/datos/arbol.js) con lo que da cada pasiva (datos/arbol.js).
   Devuelve lo que pide el motor, y lo que hace falta para reconocer y nombrar cada pasiva. */
function Arbol(dibujo, pasivas) {
  const ids = Object.keys(dibujo.n), claves = pasivas.claves.split(" "), porClave = new Map(), vecinos = {}, nodes = {}, skillOverrides = {};
  const [CHICA, NOTABLE, CLAVE, JOYA, ATRIBUTO, INICIO] = [0, 1, 2, 3, 4, 5];
  const pide = {};
  for (const [otras, suyas] of Object.entries(pasivas.piden)) for (const id of suyas) pide[id] = { nodes: otras.split(",").map(Number) };
  ids.forEach((id, i) => {
    const [x, y, tipo] = dibujo.n[id];
    porClave.set(claves[i], +id);
    vecinos[id] = [];
    nodes[id] = {
      id: claves[i], x, y, out: [], stats: pasivas.da[id] || [], isNotable: tipo === NOTABLE, isKeystone: tipo === CLAVE, isJewelSocket: tipo === JOYA, isGenericAttribute: tipo === ATRIBUTO,
      ...(pasivas.recetas[id] ? { recipe: pasivas.recetas[id] } : {}), ...(pide[id] ? { unlockConstraint: pide[id] } : {}),
    };
  });
  for (let i = 0; i < dibujo.e.length; i += 2) {
    const [a, b] = [dibujo.e[i], dibujo.e[i + 1]];
    nodes[a].out.push(String(b));
    vecinos[a].push(b);
    vecinos[b].push(a);
  }
  const classes = pasivas.clases.map((c, k) => {
    if (c.inicio) (nodes[c.inicio].classStartIndex ??= []).push(k);
    const overridePairs = {};
    for (const [id, [clave, , , stats, notable]] of Object.entries(c.cambios)) {
      porClave.set(clave, +id);
      overridePairs[id] = clave;
      skillOverrides[clave] = { id: clave, stats, isNotable: notable === 1 };
    }
    return { name: c.en, overridePairs, base_str: c.base[0], base_dex: c.base[1], base_int: c.base[2] };
  });

  const clase = (en) => pasivas.clases.find((c) => c.en === en);
  /* De qué clase y ascendencia es alguien, según cómo lo llama el juego (en español o en inglés) y sus pasivas de ascendencia.
     Tras ascender, el juego dice «Infernalista» en vez de «Bruja» */
  function quien(nombre, ascendencia = []) {
    const deClave = ascendencia.map((c) => c.match(/^Ascendancy([A-Z][a-z]+\d[a-z]?)/)?.[1]).find((a) => pasivas.ascendencias[a]);
    const asc = Object.keys(pasivas.ascendencias).find((a) => pasivas.ascendencias[a].slice(0, 2).includes(nombre)) ?? deClave ?? null;
    return { clase: (asc ? pasivas.clases[pasivas.ascendencias[asc][2]] : pasivas.clases.find((c) => c.es === nombre || c.en === nombre))?.en ?? null, asc };
  }
  // Una pasiva como la ve esa clase. tipo: 0 pequeña, 1 notable, 2 clave, 3 joya, 4 atributo
  function pasiva(id, en) {
    const [, , tipo, es, txt] = dibujo.n[id], cambio = clase(en)?.cambios[id];
    return cambio ? { id: +id, es: cambio[1], txt: cambio[2], tipo: cambio[4] ? NOTABLE : CHICA } : { id: +id, es, txt, tipo };
  }
  return {
    motor: { classes, nodes, skillOverrides }, vecinos, clase, quien, pasiva,
    // Clave del juego, que es la que sale en Client.txt y en los archivos .build. Siempre la del árbol base, aunque la clase cambie la pasiva
    id: (claveJuego) => porClave.get(claveJuego),
    clave: (id) => nodes[id].id,
    // Las del árbol común que alguien puede comprar: ni inicios de clase ni ascendencias
    sePuedePoner: (id) => id in dibujo.n && dibujo.n[id][2] !== INICIO,
    // Las que dan nombre a un tramo de la ruta
    esMeta: (id, en) => [NOTABLE, CLAVE, JOYA].includes(pasiva(id, en).tipo),
    // Los puntos que da una pasiva de ascendencia, por su clave
    concede: (clave) => pasivas.conceden[clave] ?? 0,
    receta: (id) => (pasivas.recetas[id] || []).map((i) => pasivas.emociones[i]),
  };
}
if (typeof module !== "undefined") module.exports = Arbol;
