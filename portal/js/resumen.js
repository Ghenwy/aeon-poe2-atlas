/* El resumen de Client.txt que comparten las páginas de AEON, para pedir el archivo una sola vez.
   Cada línea se vuelve a escribir solo con lo que se reconoce: lo demás, con todo el chat, no pasa de aquí. Los nombres se cambian por un número.
   Se queda en el navegador del jugador, que puede borrarlo.

   const resumen = Resumen();
   resumen.anota(trozo);     con cada trozo del archivo, aunque corte una línea por la mitad
   resumen.texto();          lo reconocido, con el formato del juego: lo entiende cualquier lector del registro
   resumen.guarda();         lo deja para las demás páginas. Devuelve la fecha, o null si no había nada o no ha cabido
   Resumen.lee();            { texto, cuando, recortado } del último guardado, o null. recortado: no cabía entero y le faltan las partidas más viejas
   Resumen.olvida();         lo borra */
const Resumen = (() => {
  const CLAVE = "aeon-registro-v1", TOPE = 1e6;
  // «fecha hora número código [INFO Client 123] mensaje». Lo que escribe un jugador lleva delante su nombre o su canal
  const LINEA = /^(\d{4}\/\d\d\/\d\d \d\d:\d\d:\d\d) \d+ [0-9a-f]+ \[(?:INFO|DEBUG) Client \d+\] (.*)$/;
  const ENTRA = /^Connected to \S+\.login\./, SUBE = /^: (\S+) (\([\p{L} '-]{1,40}\) (?:es ahora nivel|is now level) \d{1,3})\.?$/u;
  // De estos se copia lo que casa y nada más: ni la semilla de la zona ni el nombre de la pasiva
  const ZONA = /^Generating level \d+ area "(\w{1,64})"/, PASIVA = /^Successfully (?:un)?allocated passive skill id: [\w+-]{1,80}(?=,|$)/;
  const AVISOS = [
    /^: (?:Has recibido \d{1,2} puntos de (?:habilidades pasivas|habilidad pasiva de set de armas)|You have received \d{1,2} (?:Weapon Set )?Passive Skill Points)\.$/,
    /^Achie?vement stored: \w{1,64}$/,
  ];
  // FNV-1a de 64 bits: el mismo número que da PathFinder, en la web y en la aplicación
  const numero = (nombre) => [...new TextEncoder().encode(nombre)].reduce((n, byte) => BigInt.asUintN(64, (n ^ BigInt(byte)) * 0x100000001b3n), 0xcbf29ce484222325n).toString(16).padStart(16, "0");

  function Resumen() {
    // partida: lo reconocido desde la última entrada. pisadas: las zonas que ya han salido de cada personaje
    let resto = "", partidas = [], empieza = "", partida = [];
    const pisadas = new Map();
    function linea(texto) {
      const [, cuando, mensaje] = texto.match(LINEA) ?? [];
      if (!cuando) return;
      const escribe = (m) => `${cuando} [INFO Client 1] ${m}\n`, apunta = (m, que) => partida.push({ ...que, texto: escribe(m) });
      if (ENTRA.test(mensaje)) { cierra(); empieza = escribe("Connected to .login."); return; }
      const sube = mensaje.match(SUBE), zona = mensaje.match(ZONA), pasiva = mensaje.match(PASIVA);
      if (sube) { const quien = numero(sube[1]); apunta(`: ${quien} ${sube[2]}`, { quien }); }
      else if (zona) apunta(zona[0], { zona: zona[1] });
      else if (pasiva) apunta(pasiva[0]);
      else if (AVISOS.some((forma) => forma.test(mensaje))) apunta(mensaje, { aviso: true });
    }

    /* Lo que hace falta de una partida. Pasivas y avisos, todos: dicen cómo está el personaje.
       Niveles, el primero y el último del suyo: el primero que sube de los que ya han sido dueños de una partida o, si no hay ninguno,
       el primero que sube. Los demás son de quien va con él, y de ellos no se guarda nada.
       Zonas, la primera visita de cada personaje, la que había en cada aviso, y la primera y la última de la partida, que dicen quién ha entrado
       cuando el juego no lo nombra. Las repetidas eran casi todo el peso */
    function aligera() {
      const subidas = partida.filter((l) => l.quien), quien = (subidas.find((l) => pisadas.has(l.quien)) ?? subidas[0])?.quien, suyas = subidas.filter((l) => l.quien === quien);
      const quedan = new Set([suyas[0], suyas.at(-1), partida.find((l) => l.zona)]), zonas = new Set(pisadas.get(quien));
      let aqui;
      for (const l of partida) {
        if (l.zona) { aqui = l; if (!zonas.has(l.zona)) quedan.add(l); zonas.add(l.zona); }
        else if (!l.quien) { quedan.add(l); if (l.aviso) quedan.add(aqui); }
      }
      quedan.add(aqui);
      return { quien, zonas, texto: empieza + partida.filter((l) => quedan.has(l)).map((l) => l.texto).join("") };
    }
    // Se guarda por partidas, de una entrada a la siguiente. Las que no dejan nada no ocupan
    function cierra() {
      if (!partida.length) return;
      const { quien, zonas, texto } = aligera();
      partidas.push(texto);
      if (quien) pisadas.set(quien, zonas);
      partida = [];
    }
    const todas = () => partida.length ? [...partidas, aligera().texto] : partidas;
    return {
      anota(trozo) {
        const lineas = (resto + trozo).split("\n");
        // La última puede estar a medias
        resto = lineas.pop();
        for (const l of lineas) linea(l.endsWith("\r") ? l.slice(0, -1) : l);
      },
      texto: () => todas().join(""),
      // Si no cabe todo, se quedan las partidas más recientes
      guarda() {
        const l = todas();
        let desde = l.length;
        for (let cabe = TOPE; desde && l[desde - 1].length <= cabe; desde--) cabe -= l[desde - 1].length;
        if (desde === l.length) return null;
        const cuando = new Date().toISOString();
        try { localStorage.setItem(CLAVE, JSON.stringify({ cuando, recortado: desde > 0, texto: l.slice(desde).join("") })); return cuando; } catch { return null; }
      },
    };
  }
  Resumen.lee = () => { try { const { cuando, texto, recortado } = JSON.parse(localStorage.getItem(CLAVE)); return typeof texto === "string" && texto && cuando ? { cuando, texto, recortado: !!recortado } : null; } catch { return null; } };
  Resumen.olvida = () => { try { localStorage.removeItem(CLAVE); } catch { /* sin almacén no hay nada que borrar */ } };
  return Resumen;
})();
