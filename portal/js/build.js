(() => {
  const $ = (id) => document.getElementById(id), P = BUILD.pasivas, FIN = P.length - 1, ids = P.map((p) => p.id);
  const suma = (k, n) => P.slice(1, n + 1).reduce((t, p) => t + p[k], 0);
  const mapa = Arbol.mapa($("mapa"), { ruta: ids, alPulsar: (_, i) => i && ir(i) });
  let punto = 16, entera = false;

  $("tramos").innerHTML = BUILD.tramos.map(([a, b, t, d], i) => `<li><button type="button" data-i="${i}"><span>${a}–${b}</span><span><b>${t}</b>${d}</span></button></li>`).join("");
  const tramos = [...$("tramos").querySelectorAll("button")];
  tramos.forEach((b, i) => (b.onclick = () => ir(BUILD.tramos[i][1])));

  let mando = null;
  function ir(n) {
    punto = Math.max(1, Math.min(FIN, n));
    const p = P[punto], i = BUILD.tramos.findIndex(([a, b]) => punto >= a && punto <= b), [a, b] = BUILD.tramos[i];
    $("punto").value = punto;
    $("punto").style.setProperty("--p", ((punto - 1) / (FIN - 1)) * 100 + "%");
    $("punto-v").textContent = punto;
    $("menos").disabled = punto === 1;
    $("mas").disabled = punto === FIN;
    $("n-es").textContent = p.es;
    $("n-ef").textContent = p.efecto;
    $("n-en").textContent = `${p.en}. Se conecta desde ${p.desde ? "el punto " + p.desde : "el inicio"}.`;
    $("sumas").innerHTML = [["dano", "Daño"], ["velocidad", "Velocidad"], ["area", "Área"], ["reserva", "Eficiencia de reserva"]].map(([k, t]) => `<div><b>+${suma(k, punto)} %</b>${t}</div>`).join("");
    tramos.forEach((t, j) => (j === i ? t.setAttribute("aria-current", "step") : t.removeAttribute("aria-current")));
    mapa.ruta(punto, [a, b], punto);
    encuadrar(a, b);
    mando?.pintar();
  }
  function encuadrar(a, b) {
    const tr = ids.slice(a, b + 1).concat(ids[P[a].desde]);
    mapa.encuadrarPuntos(entera ? ids : tr, entera ? 1.2 : 1.5);
  }
  $("punto").oninput = (e) => ir(+e.target.value);
  $("menos").onclick = () => ir(punto - 1);
  $("mas").onclick = () => ir(punto + 1);
  $("todo").onclick = () => { entera = !entera; $("todo").textContent = entera ? "Ver solo el tramo" : "Ver ruta completa"; ir(punto); };
  addEventListener("resize", () => ir(punto));
  ir(punto);

  const zona = $("escena"), escena = Legion.montar(zona, { foco: 0.6, mando: $("mando") });
  escena.cielo.innerHTML = Arbol.sello([], { arbol: ARBOL.ascendencias.Witch1, grosor: 1.7, margen: 0.04, nodo: 0.62 });
  escena.cielo.classList.add("fijo");
    escena.cielo.style.color = "#ff8a5c";
  mando = Mando.montar(escena, {
    coste: BUILD.costes.piromano[12], reserva: BUILD.costes.espiritus, inicio: 190, eficiencia: () => suma("reserva", punto),
    nota: ({ total, falta, cuestan }) => `${total} en pie. Cada pirómano cuesta ${cuestan} con la gema a nivel 12 y tu eficiencia en el punto ${punto}. Te faltan ${falta} para el siguiente.`,
  });
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { mando.llenar(); o.disconnect(); } }, { threshold: 0.3 }).observe(zona);
})();
