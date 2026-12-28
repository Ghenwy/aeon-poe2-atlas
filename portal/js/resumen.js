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
  const ZONA = /^Generating level \d+ area "(\w{1,64})"/, PASIVA = /^Successfully (un)?allocated passive skill id: ([\w+-]{1,80})(?=,|$)/;
  const PUNTOS = /^: (?:Has recibido (\d{1,2}) puntos de (?:habilidades pasivas|(habilidad pasiva de set de armas))|You have received (\d{1,2}) (Weapon Set )?Passive Skill Points)\.$/;
  const LOGRO = /^Achie?vement stored: \w{1,64}$/;
  // FNV-1a de 64 bits: el mismo número que da PathFinder, en la web y en la aplicación
  const numero = (nombre) => [...new TextEncoder().encode(nombre)].reduce((n, byte) => BigInt.asUintN(64, (n ^ BigInt(byte)) * 0x100000001b3n), 0xcbf29ce484222325n).toString(16).padStart(16, "0");

  function Resumen() {
    // partida: lo reconocido desde la última entrada. pisadas: las zonas que ya han salido de cada personaje
    let resto = "", partidas = [], empieza = "", partida = [];
    const pisadas = new Map();
    // Para saber de quién es cada partida: dónde se quedó cada personaje, dónde acabaron las que no son de nadie, a quién le han salido alguna vez
    // las cuentas de las pasivas y quién ha subido al lado de uno de esos
    const quedo = new Map(), sueltas = [], firmes = new Set(), ajenos = new Set();
    // Mientras al registro no le falte nada, el sitio donde empieza una partida dice de quién es. grupo: ya ha habido una partida con dos nombres
    let entero = true, grupo = false;
    function linea(texto) {
      const [, cuando, mensaje] = texto.match(LINEA) ?? [];
      if (!cuando) return;
      const escribe = (m) => `${cuando} [INFO Client 1] ${m}\n`, apunta = (m, que) => partida.push({ ...que, texto: escribe(m) });
      if (ENTRA.test(mensaje)) { cierra(); empieza = escribe("Connected to .login."); return; }
      const sube = mensaje.match(SUBE), zona = mensaje.match(ZONA), pasiva = mensaje.match(PASIVA), puntos = mensaje.match(PUNTOS);
      if (sube) { const quien = numero(sube[1]); apunta(`: ${quien} ${sube[2]}`, { quien, nivel: Number(sube[2].match(/\d+$/)[0]) }); }
      else if (zona) apunta(zona[0], { zona: zona[1] });
      else if (pasiva) apunta(pasiva[0], { pasiva: pasiva[1] ? -1 : 1, id: pasiva[2] });
      // Un punto de set de armas vale por dos: se puede gastar en cada set
      else if (puntos) apunta(mensaje, { aviso: true, puntos: (puntos[1] ?? puntos[3]) * (puntos[2] ?? puntos[4] ? 2 : 1) });
      else if (LOGRO.test(mensaje)) apunta(mensaje, { aviso: true });
    }

    /* Las cuentas de las pasivas. El juego apunta las pasivas que pone y devuelve el jugador, y las de nadie más. Recorriendo la partida en orden,
       a un nombre le salen las cuentas si con sus subidas, los puntos que avisa el juego y lo devuelto nunca se pone una pasiva sin tener punto.
       Cada pasiva cuenta una vez mientras no cambie de estado, porque el juego repite líneas. Las de ascendencia no gastan de estos puntos y
       alguna los regala: desde que se pone una, la partida ya no prueba nada. Sin nombre: si hay algo que explicar */
    function cuentas(quien) {
      let saldo = 0;
      const como = new Map();
      for (const l of partida) {
        if (l.quien) { if (l.quien === quien) saldo++; }
        else if (l.puntos) saldo += l.puntos;
        else if (l.pasiva && l.id.startsWith("Ascendancy")) { if (l.pasiva > 0) return true; }
        else if (l.pasiva && como.get(l.id) !== l.pasiva) { como.set(l.id, l.pasiva); saldo -= l.pasiva; if (saldo < 0) return false; }
      }
      return true;
    }
    const uno = (l) => (l.length === 1 ? l[0] : null);
    /* Cuál de los que suben es el jugador. El juego nombra a todo el que sube cerca y no lo dice. Por este orden:
       1. Si hay pasivas que no salen sin contar ninguna subida y le salen las cuentas a uno solo de los que suben, es él. No cuenta quien ya subió
          al lado de un personaje al que le hubieran salido.
       2. Si sube un personaje que ya se conoce, es él. Si suben dos, el que se había quedado donde empieza la partida.
       3. En la primera playa, el que sube al nivel 2, que es quien empieza de cero. Si son dos, no se sabe.
       4. Un solo nombre nuevo es un personaje si donde empieza no se había quedado nadie o si allí acabó una partida de nadie, esto último fuera
          de la playa. Solo vale mientras el registro no haya enseñado nunca dos nombres en una partida: después, quien sube solo puede ser el otro.
       En lo demás no sube nadie que cuente. Lo mismo hace pathfinder/desktop/src/log.rs */
    const probado = (nombres) => (cuentas() ? null : uno(nombres.filter((n) => !ajenos.has(n) && cuentas(n))));
    function jugador(subidas, nombres, aqui, playa, suelta) {
      const conocidos = nombres.filter((n) => quedo.has(n));
      if (conocidos.length) return uno(conocidos) ?? uno(conocidos.filter((n) => aqui.includes(n)));
      const alDos = playa ? subidas.filter((l) => l.nivel === 2 && subidas.find((s) => s.quien === l.quien) === l) : [];
      if (alDos.length) return uno(alDos)?.quien ?? null;
      return !grupo && nombres.length === 1 && (!aqui.length || (!playa && suelta >= 0)) ? nombres[0] : null;
    }
    // De quién es la partida: del jugador que sube o, si no sube nadie que cuente, del único personaje que se había quedado donde empieza
    function dueño() {
      const subidas = partida.filter((l) => l.quien), nombres = [...new Set(subidas.map((l) => l.quien))], zonas = partida.filter((l) => l.zona).map((l) => l.zona);
      const sitio = zonas[0], playa = sitio === "G1_1", suelta = sueltas.indexOf(sitio), aqui = [...quedo].filter(([, donde]) => donde === sitio).map(([suyo]) => suyo);
      const seguro = probado(nombres), quien = seguro ?? jugador(subidas, nombres, aqui, playa, suelta);
      // Lo que hará el lector con lo que quede escrito: si la partida no encaja con lo visto, al registro le falta algo
      const encaja = quien ? (quedo.has(quien) ? aqui.includes(quien) : playa) : playa || aqui.length > 0, falta = !encaja && suelta < 0;
      const suyo = quien ?? (entero && !falta && !playa && aqui.length === 1 && suelta < 0 ? aqui[0] : null);
      return { quien, seguro, suyo, nombres, acaba: zonas.at(-1), falta, sobra: quien && !encaja ? suelta : -1 };
    }

    /* Lo que hace falta de una partida. Pasivas y avisos, todos: dicen cómo está el personaje.
       Niveles, el primero y el último del suyo: los demás son de quien va con él.
       Zonas, la primera visita de cada personaje, la que había en cada aviso, y la primera y la última de la partida, que dicen quién ha entrado
       cuando el juego no lo nombra. Las repetidas eran casi todo el peso */
    function aligera(quien) {
      const suyas = partida.filter((l) => l.quien && l.quien === quien);
      const quedan = new Set([suyas[0], suyas.at(-1), partida.find((l) => l.zona)]), zonas = new Set(pisadas.get(quien));
      let aqui;
      for (const l of partida) {
        if (l.zona) { aqui = l; if (!zonas.has(l.zona)) quedan.add(l); zonas.add(l.zona); }
        else if (!l.quien) { quedan.add(l); if (l.aviso) quedan.add(aqui); }
      }
      quedan.add(aqui);
      return { zonas, texto: empieza + partida.filter((l) => quedan.has(l)).map((l) => l.texto).join("") };
    }
    // Lo que enseña una partida de los que suben en ella. A nadie se le apunta de acompañante por una suposición: solo al lado de alguien
    // a quien le han salido las cuentas
    function aprende(quien, seguro, nombres) {
      if (seguro) firmes.add(seguro);
      if (firmes.has(quien)) for (const n of nombres) if (n !== quien && !quedo.has(n)) ajenos.add(n);
      if (nombres.length > 1) grupo = true;
    }
    // Se guarda por partidas, de una entrada a la siguiente. Las que no dejan nada no ocupan
    function cierra() {
      if (!partida.length) return;
      const { quien, seguro, suyo, nombres, acaba, falta, sobra } = dueño(), { zonas, texto } = aligera(quien);
      partidas.push(texto);
      if (quien) pisadas.set(quien, zonas);
      // Una partida sin zonas y sin dueño no dice nada: el lector tampoco la cuenta
      if (quien || acaba !== undefined) {
        if (falta) entero = false;
        if (sobra >= 0) sueltas.splice(sobra, 1);
        if (suyo) quedo.set(suyo, acaba ?? quedo.get(suyo) ?? "");
        else sueltas.push(acaba);
        aprende(quien, seguro, nombres);
      }
      partida = [];
    }
    const todas = () => partida.length ? [...partidas, aligera(dueño().quien).texto] : partidas;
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
