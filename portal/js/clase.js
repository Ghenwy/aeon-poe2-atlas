(() => {
  // Lo que cada ascendencia ofrece a un invocador. Los textos de esbirros salen de los datos 1.0.0.
  const ASC = [
    { id: "Witch1", nombre: "Infernalista", luz: "#ff6a55", texto: "Cancerbero leal da un sabueso infernal y Manada leal suma dos más. Vasallo de K’Tash añade un magus demonio." },
    { id: "Witch2", nombre: "Maga de sangre", luz: "#e0405a", texto: "Una de sus pasivas nombra a los esbirros. Está por estudiar si basta para una build." },
    { id: "Witch3", nombre: "Liche", luz: "#7fe8d0", texto: "Ninguna de sus pasivas nombra a los esbirros. Está por estudiar qué aporta de forma indirecta." },
  ];
  const escena = Legion.montar(document.getElementById("escena"), { foco: 0.7, focoMovil: 0.5, retrato: true });
  const alta = document.getElementById("alta"), caja = document.getElementById("asc"), detalle = document.getElementById("detalle");
  const botones = ASC.map((a) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = a.nombre;
    b.onclick = () => elegir(a);
    caja.append(b);
    return b;
  });
  function elegir(a) {
    botones.forEach((b, i) => b.setAttribute("aria-pressed", ASC[i] === a));
    alta.style.setProperty("--luz", a.luz);
    escena.teñir(a.luz);
    escena.cielo.innerHTML = Arbol.sello([], { arbol: ARBOL.ascendencias[a.id], grosor: 1.7, margen: 0.04, nodo: 0.62 });
    escena.cielo.classList.add("fijo");
    escena.cielo.style.color = a.luz;
    detalle.textContent = a.texto;
  }
  elegir(ASC[0]);

  // Las dos últimas son rutas reales y conectadas, pero solo enseñan cómo queda la lista con varias builds.
  const COMUN = [54447, 4739, 22419, 18407, 47555, 39886, 56935, 57710, 8616, 46819, 14543];
  const BUILDS = [
    { nombre: "Legión de fuego", url: "legion-de-fuego.html", color: "var(--brasa)", texto: "Pirómanos, espíritus encolerizados y tres sabuesos. Limpia grupos sin que tengas que apuntar.", estado: "En auditoría", datos: ["Infernalista", "Niveles 1 a 50", "Parche 1.0.0"],
      ruta: [54447, 4739, 18845, 1755, 41965, 51184, 22314, 22821, 3823, 10192, 60230] },
    { nombre: "Séquito gigante", color: "var(--espectro)", texto: "Ejemplo de ficha. La ruta llega a «Gigantic Following», pero la build no existe todavía.", estado: "Ejemplo de diseño", datos: ["19 pasivas"],
      ruta: [...COMUN, 49512, 15885, 11679, 61042, 54453, 19006, 39461, 229, 46365] },
    { nombre: "Sed de sacrificio", color: "var(--alma)", texto: "Ejemplo de ficha. La ruta llega a «Lust for Sacrifice», pero la build no existe todavía.", estado: "Ejemplo de diseño", datos: ["15 pasivas"],
      ruta: [...COMUN, 5314, 29009, 45570, 43713, 27009] },
  ];
  if (window.BUILD) BUILDS[0].ruta = BUILD.pasivas.map((p) => p.id);
  document.getElementById("builds").innerHTML = BUILDS.map((b) => {
    const e = b.url ? "a" : "div";
    return `<${e} class="fila-build${b.url ? "" : " ejemplo"}"${b.url ? ` href="${b.url}"` : ""} style="--f:${b.color}">${Arbol.sello(b.ruta, { grosor: 5 })}<div><h3>${b.nombre}</h3><p>${b.texto}</p></div><div class="datos"><span class="estado${b.url ? "" : " gris"}">${b.estado}</span>${b.datos.map((d) => `<span>${d}</span>`).join("")}</div></${e}>`;
  }).join("");
})();
