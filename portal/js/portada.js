(() => {
  const escena = Legion.montar(document.getElementById("escena"), { foco: 0.655, mando: document.getElementById("mando") });
  escena.cielo.append(Arbol.rosa(1500));
  const mando = Mando.montar(escena, {
    coste: 42, reserva: 30, inicio: 330,
    nota: ({ total, falta }) => `${total} en pie. Te faltan ${falta} de Espíritu para el siguiente pirómano. Ejemplo con la gema a nivel 12 (42 cada uno) y topes de la guía en revisión.`,
  });
  // El ejército se levanta una sola vez, cuando ya se ha leído el título.
  setTimeout(mando.llenar, 700);

  // Orden por pasivas cercanas. e: esbirros, c: compañeros, a 15 pasos o menos del inicio.
  const INICIO = { n: [54447, 60, 0], no: [61525, 44, 1], se: [50459, 2, 26], ne: [44683, 14, 2], s: [50986, 1, 9], so: [47175, 7, 0] };
  const CLASES = [["Bruja", "n", "bruja.html"], ["Hechicera", "n"], ["Druida", "no"], ["Exploradora", "se"], ["Cazadora", "se"], ["Monje", "ne"], ["Sombra", "ne"], ["Mercenario", "s"], ["Duelista", "s"], ["Guerrero", "so"]];
  const mapa = Arbol.mapa(document.getElementById("mapa"), { vista: { x: 0, y: 0, z: 1.02 } });
  const lista = document.getElementById("lista");
  let elegida = null;
  function enfocar(el, sector) {
    if (elegida === el) return;
    elegida?.classList.remove("activa");
    elegida = el;
    el.classList.add("activa");
    const p = Arbol.porId.get(INICIO[sector][0]), d = Math.hypot(p[1], p[2]);
    mapa.ir({ x: (p[1] / d) * 5200, y: (p[2] / d) * 5200, z: 1.75 });
    mapa.iluminar({ x: (p[1] / d) * 5200, y: (p[2] / d) * 5200, r: 7600, color: sector === "se" || sector === "s" ? "#6f8f34" : "#b4531c" });
  }
  for (const [nombre, sector, url] of CLASES) {
    const [, e, c] = INICIO[sector], li = document.createElement("li"), el = document.createElement(url ? "a" : "button");
    if (url) el.href = url; else el.type = "button";
    el.innerHTML = `<span class="n">${nombre}</span><span class="c"><span class="${url ? "lista" : ""}">${url ? "Ver builds" : "En estudio"}</span></span><span class="barra" aria-hidden="true"><i style="width:${(e / 62) * 100}%;--f:var(--brasa)"></i><i style="width:${(c / 62) * 100}%;--f:var(--bestia)"></i></span><span class="oculto">${e} pasivas de esbirros y ${c} de compañeros cerca del inicio</span>`;
    el.addEventListener("pointerenter", () => enfocar(el, sector));
    el.addEventListener("focus", () => enfocar(el, sector));
    el.addEventListener("click", () => enfocar(el, sector));
    li.append(el);
    lista.append(li);
  }
  lista.addEventListener("pointerleave", () => { elegida?.classList.remove("activa"); elegida = null; mapa.ir({ x: 0, y: 0, z: 1.02 }); mapa.iluminar(null); });
})();
