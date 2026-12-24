(() => {
  const F = Figuras, FAMILIAS = [
    ["Pirómano", "Brasa. Lanza fuego por su cuenta.", "#ff9a4d", (c) => F.esqueleto(c, "piromano", 57), 0.62],
    ["Guerrero", "Brasa. Es la primera línea.", "#ff9a4d", (c) => F.esqueleto(c, "guerrero", 24), 0.6],
    ["Constructo", "Hueso. Es temporal y sale de los cadáveres.", "#ece3cc", (c) => F.constructo(c, 7), 0.42],
    ["Sabueso infernal", "Demonio. Va por delante.", "#ff6a55", (c) => F.sabueso(c, 4), 0.38],
    ["Invocadora", "Alma. Es la única luz que no arde.", "#7fe8d0", (c) => F.invocadora(c), 0.56],
  ];
  document.getElementById("familias").innerHTML = FAMILIAS.map(([n, t, f]) => `<figure style="--f:${f}"><canvas width="480" height="640" aria-hidden="true"></canvas><figcaption><b>${n}</b>${t}</figcaption></figure>`).join("");
  document.querySelectorAll("#familias canvas").forEach((l, i) => {
    const c = l.getContext("2d"), k = 640 * FAMILIAS[i][4], g = c.createRadialGradient(240, 330, 0, 240, 330, 330);
    g.addColorStop(0, FAMILIAS[i][2] + "55"); g.addColorStop(1, FAMILIAS[i][2] + "00");
    c.fillStyle = g; c.fillRect(0, 0, 480, 640);
    c.translate(240, 600); c.scale(k, k);
    FAMILIAS[i][3](c);
  });

  // Nombres en español según PoE2DB. Los que no se han podido comprobar siguen en inglés.
  const ES = { Witch1: "Infernalista", Witch2: "Maga de sangre", Witch3: "Liche", Ranger1: "Tiradora", Ranger3: "Rastreadora", Duelist1: "Maestro de armas", Warrior1: "Titán", Warrior2: "Adalid de guerra", Warrior3: "Herrero de Kitava", Sorceress1: "Tejetormentas", Sorceress2: "Cronomante", Sorceress3: "Discípula de Varashta", Huntress1: "Amazona", Huntress2: "Caminante espiritual", Huntress3: "Ritualista", Mercenary1: "Estratega", Mercenary2: "Cazador de brujas", Mercenary3: "Legionario gemita", Monk1: "Artista marcial", Monk2: "Invocador", Monk3: "Acólito de Chayula", Druid1: "Oráculo", Druid2: "Chamán" };
  const CLASE = { Witch: "Bruja", Ranger: "Exploradora", Duelist: "Duelista", Shadow: "Sombra", Warrior: "Guerrero", Sorceress: "Hechicera", Huntress: "Cazadora", Mercenary: "Mercenario", Monk: "Monje", Druid: "Druida" };
  document.getElementById("sellos").innerHTML = Object.entries(ARBOL.ascendencias).map(([id, a]) => `<li>${Arbol.sello([], { arbol: a, grosor: 4, margen: 0.06 })}${ES[id] || a.nombre}<small>${CLASE[id.slice(0, -1)]}</small></li>`).join("");
  const demo = document.getElementById("demo");
  demo.oninput = () => demo.style.setProperty("--p", demo.value + "%");
})();
