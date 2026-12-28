(() => {
  const FAMILIAS = [
    ["Pirómano", "Brasa. Lanza fuego por su cuenta.", "#ff9a4d", "piromanos"],
    ["Espíritu encolerizado", "Brasa. Vuela y dura poco.", "#ff9a4d", "espiritus"],
    ["Constructo", "Hueso. Es temporal y sale de los cadáveres.", "#ece3cc", "constructos"],
    ["Sabueso infernal", "Demonio. Va por delante.", "#ff6a55", "sabuesos"],
    ["Kelari", "Brasa. Explota donde se lo mandes.", "var(--brasa)", "kelari"],
    ["Arma viviente", "Brasa. Una maza que pelea sola.", "var(--brasa)", "arma"],
    ["Escuadra de artillería", "Brasa. Dispara cuando se lo mandas.", "var(--brasa)", "artilleria"],
    ["Estandarte de guerra", "Brasa. Hace que los demás peguen más.", "var(--brasa)", "estandarte"],
    ["Bruja", "Alma. Ilumina con su cetro.", "#7fe8d0", "invocadora"],
    ["Druida", "Bestia. Las hojas salen de sus manos.", "var(--bestia)", "druida"],
    ["Cazadora", "Bestia. La luz va en la punta de su lanza.", "var(--bestia)", "cazadora"],
    ["Exploradora", "Espectro. Va en la flecha.", "var(--espectro)", "exploradora"],
    ["Hechicera", "Brasa. La arena le obedece.", "var(--brasa)", "hechicera"],
    ["Mercenario", "Brasa. La chispa está en su granada.", "var(--brasa)", "mercenario"],
    ["Guerrero", "Brasa. El mazo sale de la forja.", "var(--brasa)", "titan"],
    ["Monje", "Espectro. Lleva la llama en la palma.", "var(--espectro)", "monje"],
    ["Mago de escarcha", "Escarcha. Protege a los demás esbirros.", "var(--escarcha)", "escarcha"],
    ["Guerrero esqueleto", "Alma. Pelea con espada y rodela.", "var(--alma)", "guerrero"],
    ["Bruto esqueleto", "Alma. Un mazo que aturde.", "var(--alma)", "bruto"],
    ["Desgarrador esqueleto", "Alma. Dos hachas y mucha furia.", "var(--alma)", "segador"],
    ["Tirador esqueleto", "Alma. Dispara desde atrás.", "var(--alma)", "tirador"],
    ["Clérigo esqueleto", "Alma. Cura y levanta a los caídos.", "var(--alma)", "clerigo"],
    ["Zombi", "Alma. Sale de un cadáver y dura poco.", "var(--alma)", "zombi"],
    ["Mago de tormentas", "Azul de escarcha. Lanza rayos desde lejos.", "var(--escarcha)", "tormenta"],
    ["Enjambre voraz", "Insectos. Persiguen y envenenan a los enemigos.", "var(--bestia)", "enjambre"],
    ["Protector de la Llama", "Espectro. El maestro del Monje.", "var(--espectro)", "protector"],
    ["Guardia vaal", "Espectro. Lanza bombas.", "var(--espectro)", "guardia"],
    ["Cosechador de plaga", "Espectro. Una mantis que se cura al pegar.", "var(--espectro)", "cosechador"],
    ["Fanático de caos", "Espectro. Lanza Chispa.", "var(--espectro)", "fanatico"],
    ["Asesino orok", "Espectro. Dos dagas y mucha prisa.", "var(--espectro)", "orok"],
    ["Arquera cultista", "Espectro. Hace llover flechas de caos.", "var(--espectro)", "cultista"],
    ["Tirador maraketh", "Espectro. Flechas y tornados de arena.", "var(--espectro)", "maraketh"],
    ["Guardia eterno", "Espectro. Desaparece y cae al lado de su presa.", "var(--espectro)", "carcelero"],
    ["Cangrejo tropical", "Espectro. Púas que congelan.", "var(--espectro)", "cangrejo"],
    ["Avispa abrumadora", "Espectro. Vuela y llega a todas partes.", "var(--espectro)", "avispon"],
    ["Subordinado", "Espectro. Salta encima una y otra vez.", "var(--espectro)", "subordinado"],
    ["Especialista filocortante", "Espectro. Cuatro cuchillas y ningún miedo.", "var(--espectro)", "filocortante"],
    ["Rompecostillas", "Espectro. No pega: maldice.", "var(--espectro)", "rompecostillas"],
    ["Entusiasta portaestandarte", "Espectro. No pega: cura.", "var(--espectro)", "portaestandarte"],
    ["Hormiga picadora", "Espectro. Muerde sin parar.", "var(--espectro)", "hormigas"],
    ["Soldado de terracota", "Espectro. Barro cocido con la luz dentro.", "var(--espectro)", "terracota"],
    ["Elemental de sangre", "Espectro. Aguanta delante del jefe.", "var(--espectro)", "sangre"],
    ["Saqueador del clan del sol", "Espectro. Corre y arroja la lanza.", "var(--espectro)", "saqueador"],
    ["Jabalí colmillo siniestro", "Espectro. Embiste.", "var(--espectro)", "colmillo"],
    ["Sargento cuadrila", "Bestia. El peso pesado.", "var(--bestia)", "gorila"],
    ["Protector salvaje", "Bestia. Ruge e intimida.", "var(--bestia)", "oso"],
    ["Recipiente de espíritu", "Espectro. Cambia de forma con lo que le engarces.", "var(--espectro)", "recipiente"],
    ["Manada de lobos", "Bestia. Compañeros de cuerpo a cuerpo.", "var(--bestia)", "lobos"],
    ["Avispa domada", "Bestia. Se une como compañera.", "var(--bestia)", "avispaB"],
    ["Avispa vinculada", "Espectro. Se invoca a partir de un cadáver.", "var(--espectro)", "avispa"],
  ];
  document.getElementById("familias").innerHTML = FAMILIAS.map(([n, t, f, i]) => `<figure style="--f:${f}"><img src="img/legion/lamina-${i}.webp" width="480" height="640" alt="${n}"><figcaption><b>${n}</b>${t}</figcaption></figure>`).join("");

  // Nombres en español según PoE2DB. Los que no se han podido comprobar siguen en inglés.
  const ES = { Witch1: "Infernalista", Witch2: "Maga de sangre", Witch3: "Liche", Ranger1: "Tiradora", Ranger3: "Rastreadora", Duelist1: "Maestro de armas", Warrior1: "Titán", Warrior2: "Adalid de guerra", Warrior3: "Herrero de Kitava", Sorceress1: "Tejetormentas", Sorceress2: "Cronomante", Sorceress3: "Discípula de Varashta", Huntress1: "Amazona", Huntress2: "Caminante espiritual", Huntress3: "Ritualista", Mercenary1: "Estratega", Mercenary2: "Cazador de brujas", Mercenary3: "Legionario gemita", Monk1: "Artista marcial", Monk2: "Invocador", Monk3: "Acólito de Chayula", Druid1: "Oráculo", Druid2: "Chamán" };
  const CLASE = { Witch: "Bruja", Ranger: "Exploradora", Duelist: "Duelista", Shadow: "Sombra", Warrior: "Guerrero", Sorceress: "Hechicera", Huntress: "Cazadora", Mercenary: "Mercenario", Monk: "Monje", Druid: "Druida" };
  document.getElementById("sellos").innerHTML = Object.entries(ARBOL.ascendencias).map(([id, a]) => `<li>${Arbol.sello(a)}${ES[id] || a.nombre}<small>${CLASE[id.slice(0, -1)]}</small></li>`).join("");
  const entrada = document.querySelector(".umbral"), luces = document.querySelectorAll(".prueba-luz button");
  for (const b of luces) b.onclick = () => {
    luces.forEach((x) => x.setAttribute("aria-pressed", x === b));
    entrada.dataset.luz = b.dataset.luz;
    entrada.escena?.teñir(Aeon.color(entrada, "--luz"));
  };
  const demo = document.getElementById("demo");
  demo.oninput = () => demo.style.setProperty("--p", demo.value + "%");
})();
