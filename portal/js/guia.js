(() => {
  const FAMILIAS = [
    ["Pirómano", "Brasa. Lanza fuego por su cuenta.", "#ff9a4d", "piromanos"],
    ["Espíritu encolerizado", "Brasa. Vuela y dura poco.", "#ff9a4d", "espiritus"],
    ["Constructo", "Hueso. Es temporal y sale de los cadáveres.", "#ece3cc", "constructos"],
    ["Sabueso infernal", "Demonio. Va por delante.", "#ff6a55", "sabuesos"],
    ["Invocadora", "Alma. Es la única luz que no arde.", "#7fe8d0", "invocadora"],
  ];
  document.getElementById("familias").innerHTML = FAMILIAS.map(([n, t, f, i]) => `<figure style="--f:${f}"><img src="img/legion/lamina-${i}.webp" width="480" height="640" alt="${n}"><figcaption><b>${n}</b>${t}</figcaption></figure>`).join("");

  // Nombres en español según PoE2DB. Los que no se han podido comprobar siguen en inglés.
  const ES = { Witch1: "Infernalista", Witch2: "Maga de sangre", Witch3: "Liche", Ranger1: "Tiradora", Ranger3: "Rastreadora", Duelist1: "Maestro de armas", Warrior1: "Titán", Warrior2: "Adalid de guerra", Warrior3: "Herrero de Kitava", Sorceress1: "Tejetormentas", Sorceress2: "Cronomante", Sorceress3: "Discípula de Varashta", Huntress1: "Amazona", Huntress2: "Caminante espiritual", Huntress3: "Ritualista", Mercenary1: "Estratega", Mercenary2: "Cazador de brujas", Mercenary3: "Legionario gemita", Monk1: "Artista marcial", Monk2: "Invocador", Monk3: "Acólito de Chayula", Druid1: "Oráculo", Druid2: "Chamán" };
  const CLASE = { Witch: "Bruja", Ranger: "Exploradora", Duelist: "Duelista", Shadow: "Sombra", Warrior: "Guerrero", Sorceress: "Hechicera", Huntress: "Cazadora", Mercenary: "Mercenario", Monk: "Monje", Druid: "Druida" };
  document.getElementById("sellos").innerHTML = Object.entries(ARBOL.ascendencias).map(([id, a]) => `<li>${Arbol.sello([], { arbol: a, grosor: 4, margen: 0.06 })}${ES[id] || a.nombre}<small>${CLASE[id.slice(0, -1)]}</small></li>`).join("");
  const demo = document.getElementById("demo");
  demo.oninput = () => demo.style.setProperty("--p", demo.value + "%");
})();
