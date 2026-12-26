/* Lee un código de Path of Building para PoE 2, el texto largo que sacan su botón «Generate» y las fichas de poe.ninja.
   Trae la clase, el nivel, las pasivas y los atributos ya sumados. Devuelve un personaje como los de js/registro.js, con su ficha. */
async function deCodigo(texto, A) {
  const codigo = texto.replace(/\s+/g, "");
  if (/^https?:/i.test(codigo)) throw Error("Eso es un enlace. Ábrelo, copia el código que hay dentro y pégalo aquí.");
  let xml;
  try {
    const comprimido = Uint8Array.from(atob(codigo.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    xml = await new Response(new Blob([comprimido]).stream().pipeThrough(new DecompressionStream("deflate"))).text();
  } catch { throw Error("Ese texto no es un código de Path of Building. Cópialo entero, sin espacios de más."); }
  if (!xml.includes("<PathOfBuilding2")) throw Error("Ese código no es de Path of Exile 2.");

  // Path of Building escribe cada dato entre comillas dobles, sin más complicación. Un código puede traer varios árboles: vale el que esté abierto
  const datos = (trozo, etiqueta) => [...trozo.matchAll(new RegExp(`<${etiqueta}\\b((?:[^>"]|"[^"]*")*)`, "g"))].map(([, a]) => Object.fromEntries([...a.matchAll(/(\w+)="([^"]*)"/g)].map(([, k, v]) => [k, v])));
  const [build = {}] = datos(xml, "Build"), [tree = {}] = datos(xml, "Tree"), trozo = xml.split(/(?=<Spec\b)/)[+tree.activeSpec || 1] ?? "", [spec = {}] = datos(trozo, "Spec");
  if (spec.treeVersion && spec.treeVersion !== "1_0") throw Error("Ese código es de un parche anterior al 1.0 y el árbol ha cambiado. Actualízalo en Path of Building.");
  const { clase, asc } = [build.ascendClassName, build.className].map((n) => A.quien(n)).find((q) => q.clase) ?? {};
  const lista = (t = "") => t.split(",").filter(Boolean).map(Number), otroSet = lista(datos(trozo, "WeaponSet2")[0]?.nodes), pasivas = lista(spec.nodes).filter((id) => A.sePuedePoner(id) && !otroSet.includes(id));
  const suma = Object.fromEntries(datos(xml, "PlayerStat").map((s) => [s.stat, Math.round(+s.value)])), ficha = suma.Str && suma.Dex && suma.Int ? { F: suma.Str, D: suma.Dex, I: suma.Int } : null;
  if (!clase || !pasivas.length) throw Error("Ese código no dice qué clase es o no tiene pasivas puestas.");
  return { clase, asc, nivel: +build.level || 1, puntos: pasivas.length, pasivas, ascendencia: [], cuando: null, entero: true, desconocidas: 0, ficha };
}
if (typeof module !== "undefined") module.exports = deCodigo;
