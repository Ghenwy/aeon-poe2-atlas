/* El resumen de Client.txt que comparten las páginas de AEON, para pedir el archivo una sola vez.
   Cada línea se vuelve a escribir solo con lo que se reconoce: lo demás, con todo el chat, no pasa de aquí. Los nombres se cambian por un número.
   Se queda en el navegador del jugador, que puede borrarlo.

   const resumen = Resumen();
   resumen.anota(trozo);     con cada trozo del archivo, aunque corte una línea por la mitad
   resumen.texto();          lo reconocido, con el formato del juego: lo entiende cualquier lector del registro
   resumen.guarda();         lo deja para las demás páginas. Devuelve la fecha, o null si no había nada o no ha cabido
   Resumen.lee();            { texto, cuando } del último guardado, o null
   Resumen.olvida();         lo borra */
const Resumen = (() => {
  const CLAVE = "aeon-registro-v1", TOPE = 1e6;
  // «fecha hora número código [INFO Client 123] mensaje». Lo que escribe un jugador lleva delante su nombre o su canal
  const LINEA = /^(\d{4}\/\d\d\/\d\d \d\d:\d\d:\d\d) \d+ [0-9a-f]+ \[(?:INFO|DEBUG) Client \d+\] (.*)$/;
  const ENTRA = /^Connected to \S+\.login\./, SUBE = /^: (\S+) (\([\p{L} '-]{1,40}\) (?:es ahora nivel|is now level) \d{1,3})\.?$/u;
  // De estos se copia lo que casa y nada más: ni la semilla de la zona ni el nombre de la pasiva
  const SIRVEN = [
    /^Generating level \d+ area "\w{1,64}"/,
    /^Successfully (?:un)?allocated passive skill id: [\w+-]{1,80}(?=,|$)/,
    /^: (?:Has recibido \d{1,2} puntos de (?:habilidades pasivas|habilidad pasiva de set de armas)|You have received \d{1,2} (?:Weapon Set )?Passive Skill Points)\.$/,
    /^Achie?vement stored: \w{1,64}$/,
  ];
  // FNV-1a de 64 bits: el mismo número que da PathFinder, en la web y en la aplicación
  const numero = (nombre) => [...new TextEncoder().encode(nombre)].reduce((n, byte) => BigInt.asUintN(64, (n ^ BigInt(byte)) * 0x100000001b3n), 0xcbf29ce484222325n).toString(16).padStart(16, "0");

  function Resumen() {
    let resto = "", partidas = [], empieza = "", partida = "";
    function linea(texto) {
      const [, cuando, mensaje] = texto.match(LINEA) ?? [];
      if (!cuando) return;
      const escribe = (m) => `${cuando} [INFO Client 1] ${m}\n`;
      if (ENTRA.test(mensaje)) { cierra(); empieza = escribe("Connected to .login."); return; }
      const sube = mensaje.match(SUBE), sirve = sube ? `: ${numero(sube[1])} ${sube[2]}` : SIRVEN.reduce((r, forma) => r ?? mensaje.match(forma)?.[0], undefined);
      if (sirve) partida += escribe(sirve);
    }
    // Se guarda por partidas, de una entrada a la siguiente. Las que no dejan nada no ocupan
    function cierra() {
      if (partida) partidas.push(empieza + partida);
      partida = "";
    }
    const todas = () => partida ? [...partidas, empieza + partida] : partidas;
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
        try { localStorage.setItem(CLAVE, JSON.stringify({ cuando, texto: l.slice(desde).join("") })); return cuando; } catch { return null; }
      },
    };
  }
  Resumen.lee = () => { try { const { cuando, texto } = JSON.parse(localStorage.getItem(CLAVE)); return typeof texto === "string" && texto && cuando ? { cuando, texto } : null; } catch { return null; } };
  Resumen.olvida = () => { try { localStorage.removeItem(CLAVE); } catch { /* sin almacén no hay nada que borrar */ } };
  return Resumen;
})();
