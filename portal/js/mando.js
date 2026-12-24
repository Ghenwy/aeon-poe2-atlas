/* Panel de mando: reparte el Espíritu y mueve la escena. Lo usan la portada y la página de build. */
(() => {
  const TROPAS = [
    { id: "piromanos", uno: "pirómano", varios: "pirómanos", color: "var(--brasa)" },
    { id: "espiritus", uno: "espíritu", varios: "espíritus", color: "var(--brasa)", tope: 10 },
    { id: "constructos", uno: "constructo", varios: "constructos", color: "var(--hueso)", tope: 14 },
    { id: "sabuesos", uno: "sabueso", varios: "sabuesos", color: "var(--demonio)", tope: 3 },
  ];

  /* El coste se divide entre 1 + eficiencia y se redondea hacia arriba, el caso prudente. */
  function calcular({ espiritu, coste, reserva, eficiencia = 0, conEspiritus }) {
    const real = (n) => Math.ceil((100 * n) / (100 + eficiencia));
    const activa = conEspiritus && espiritu >= real(reserva);
    const libre = espiritu - (activa ? real(reserva) : 0);
    const cuestan = real(coste), n = Math.floor(libre / cuestan);
    return { piromanos: n, activa, cuestan, falta: cuestan * (n + 1) - libre };
  }

  function montar(escena, { coste, reserva, eficiencia = () => 0, inicio = 230, nota }) {
    const $ = (id) => document.getElementById(id);
    const barra = $("espiritu"), caja = document.querySelector(".tropas"), activas = new Set(TROPAS.map((t) => t.id));
    const botones = TROPAS.map((t) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tropa-b";
      b.style.setProperty("--f", t.color);
      b.innerHTML = "<b></b><span></span>";
      b.onclick = () => { activas.has(t.id) ? activas.delete(t.id) : activas.add(t.id); pintar(); };
      caja.append(b);
      return b;
    });
    function pintar() {
      const espiritu = +barra.value, r = calcular({ espiritu, coste, reserva, eficiencia: eficiencia(), conEspiritus: activas.has("espiritus") });
      barra.style.setProperty("--p", (espiritu / barra.max) * 100 + "%");
      $("espiritu-v").textContent = espiritu;
      const cuenta = {};
      TROPAS.forEach((t, i) => {
        let n = t.id === "piromanos" ? r.piromanos : t.tope;
        if (!activas.has(t.id) || (t.id === "espiritus" && !r.activa)) n = 0;
        cuenta[t.id] = n;
        botones[i].setAttribute("aria-pressed", activas.has(t.id));
        botones[i].children[0].textContent = n;
        botones[i].children[1].textContent = n === 1 ? t.uno : t.varios;
      });
      const total = Object.values(cuenta).reduce((a, b) => a + b, 0);
      $("mando-nota").textContent = nota({ ...r, total });
      escena.poner(cuenta);
    }
    barra.oninput = pintar;
    pintar();
    return { pintar, llenar() { barra.value = inicio; pintar(); } };
  }

  window.Mando = { montar, calcular };
})();
