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
  // Cuántos: del 1 al 9, como los leen pathfinder/desktop/src/log.rs y pathfinder/src/journal.js
  const PUNTOS = /^: (?:Has recibido ([1-9]) puntos de (?:habilidades pasivas|(habilidad pasiva de set de armas))|You have received ([1-9]) (Weapon Set )?Passive Skill Points)\.$/;
  const LOGRO = /^Achie?vement stored: \w{1,64}$/;
  // FNV-1a de 64 bits: el mismo número que da PathFinder, en la web y en la aplicación
  const numero = (nombre) => [...new TextEncoder().encode(nombre)].reduce((n, byte) => BigInt.asUintN(64, (n ^ BigInt(byte)) * 0x100000001b3n), 0xcbf29ce484222325n).toString(16).padStart(16, "0");

  function Resumen() {
    // partida: lo reconocido desde la última entrada. cerradas: las anteriores, cada una con su línea de entrada. De quién es cada una
    // se decide al final, con el registro entero a la vista
    let resto = "", empieza = "", partida = [], escritas = null;
    const cerradas = [];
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
    // Se guarda por partidas, de una entrada a la siguiente. Las que no dejan nada no ocupan. De las zonas bastan la primera vez de cada una,
    // la que había en cada aviso y la última: las repetidas eran casi todo el peso
    function cierra() {
      if (!partida.length) return;
      const quedan = new Set(), vistas = new Set();
      let aqui;
      for (const l of partida) {
        if (!l.zona) { quedan.add(l); if (l.aviso) quedan.add(aqui); continue; }
        aqui = l;
        if (!vistas.has(l.zona)) quedan.add(l);
        vistas.add(l.zona);
      }
      quedan.add(aqui);
      // En copia: lo que corta una expresión regular lleva detrás el trozo entero del archivo, y así ese trozo no se queda en la memoria
      cerradas.push(JSON.parse(JSON.stringify({ empieza, lineas: partida.filter((l) => quedan.has(l)) })));
      partida = [];
    }

    const uno = (l) => (l.length === 1 ? l[0] : null);
    /* Las cuentas de las pasivas. El juego apunta las pasivas que pone y devuelve el jugador, y las de nadie más. Recorriendo la partida en orden,
       a un nombre le salen las cuentas si con sus subidas, los puntos que avisa el juego y lo devuelto nunca se pone una pasiva sin tener punto.
       Cada pasiva cuenta una vez mientras no cambie de estado, porque el juego repite líneas. Las de ascendencia no gastan de estos puntos y
       alguna los regala: desde que se pone una, la partida ya no prueba nada. Sin nombre: si hay algo que explicar */
    function cuentas(lineas, quien) {
      let saldo = 0;
      const como = new Map();
      for (const l of lineas) {
        if (l.quien) { if (l.quien === quien) saldo++; }
        else if (l.puntos) saldo += l.puntos;
        else if (l.pasiva && l.id.startsWith("Ascendancy")) { if (l.pasiva > 0) return true; }
        else if (l.pasiva && como.get(l.id) !== l.pasiva) { como.set(l.id, l.pasiva); saldo -= l.pasiva; if (saldo < 0) return false; }
      }
      return true;
    }

    /* De quién es cada partida. El juego nombra a todo el que sube cerca y no dice cuál es el jugador. De los que suben, por este orden:
       1. Un personaje seguro, si es el único de ellos que sube.
       2. Si hay pasivas que no salen sin contar ninguna subida y le salen las cuentas a uno solo, es él.
       3. Un personaje que ya se conoce. Si suben dos, el que se había quedado donde empieza la partida.
       4. En la primera playa, el que sube al nivel 2, que es quien empieza de cero. Si son dos, no se sabe.
       5. Un solo nombre nuevo, si donde empieza no se había quedado nadie o si allí acabó una partida de nadie, esto último fuera de la playa.
          Solo vale mientras el registro no haya enseñado dos nombres en una partida: después, quien sube solo puede ser el otro.
       Un acompañante no cuenta en ninguna: lo es quien sube en la partida de un personaje al que alguna vez le han salido las cuentas.
       Si no sube nadie que cuente, la partida es del único personaje que se había quedado donde empieza, mientras al registro no le falte nada.
       seguros y acompañan: lo que dice el registro entero, que lo cuenta sabido(). Devuelve quién sale en cada partida.
       Lo mismo hace pathfinder/desktop/src/log.rs */
    function decide(todas, seguros, acompañan) {
      // Dónde se quedó cada personaje, dónde acabaron las partidas de nadie, a quién le han salido las cuentas y quién ha subido a su lado
      const quedo = new Map(), sueltas = [], firmes = new Set(seguros), ajenos = new Set(acompañan);
      // Mientras al registro no le falte nada, el sitio donde empieza una partida dice de quién es. grupo: ya ha habido una partida con dos nombres
      let entero = true, grupo = false;
      function jugador(subidas, nombres, cuentan, aqui, playa, suelta) {
        const conocidos = nombres.filter((n) => quedo.has(n));
        if (conocidos.length) return uno(conocidos) ?? uno(conocidos.filter((n) => aqui.includes(n)));
        const alDos = playa ? cuentan.filter((n) => subidas.find((l) => l.quien === n).nivel === 2) : [];
        if (alDos.length) return uno(alDos);
        return !grupo && nombres.length === 1 && cuentan.length === 1 && (!aqui.length || (!playa && suelta >= 0)) ? nombres[0] : null;
      }
      // A nadie se le apunta de acompañante por una suposición: solo al lado de alguien a quien le han salido las cuentas
      function aprende(quien, probado, nombres) {
        if (probado && probado === quien) firmes.add(quien);
        if (firmes.has(quien)) for (const n of nombres) if (n !== quien && !quedo.has(n)) ajenos.add(n);
        if (nombres.length > 1) grupo = true;
      }
      // Cuál de los que suben es el jugador, y si es porque le salen las cuentas en esta partida
      function sube(lineas, aqui, playa, suelta) {
        const subidas = lineas.filter((l) => l.quien), nombres = [...new Set(subidas.map((l) => l.quien))], cuentan = nombres.filter((n) => !ajenos.has(n));
        const probado = cuentas(lineas) ? null : uno(cuentan.filter((n) => cuentas(lineas, n)));
        return { nombres, probado, quien: uno(cuentan.filter((n) => seguros.has(n))) ?? probado ?? jugador(subidas, nombres, cuentan, aqui, playa, suelta) };
      }
      // De quién es la partida: del jugador que sube o, si no sube nadie que cuente, del único personaje que se había quedado donde empieza
      function dueño(lineas) {
        const zonas = lineas.filter((l) => l.zona).map((l) => l.zona), sitio = zonas[0], playa = sitio === "G1_1", suelta = sueltas.indexOf(sitio);
        const aqui = [...quedo].filter(([, donde]) => donde === sitio).map(([suyo]) => suyo), { nombres, probado, quien } = sube(lineas, aqui, playa, suelta);
        // Lo que hará el lector con lo que quede escrito: si la partida no encaja con lo visto, al registro le falta algo
        const encaja = quien ? (quedo.has(quien) ? aqui.includes(quien) : playa) : playa || aqui.length > 0, falta = !encaja && suelta < 0;
        const suyo = quien ?? (entero && !falta && !playa && aqui.length === 1 && suelta < 0 ? aqui[0] : null);
        return { quien, probado, suyo, nombres, acaba: zonas.at(-1), falta, sobra: quien && !encaja ? suelta : -1 };
      }
      function una({ lineas }) {
        const { quien, probado, suyo, nombres, acaba, falta, sobra } = dueño(lineas);
        // Una partida sin zonas y sin dueño no dice nada: el lector tampoco la cuenta
        if (quien || acaba !== undefined) {
          if (falta) entero = false;
          if (sobra >= 0) sueltas.splice(sobra, 1);
          if (suyo) quedo.set(suyo, acaba ?? quedo.get(suyo) ?? "");
          else sueltas.push(acaba);
          aprende(quien, probado, nombres);
        }
        return quien;
      }
      return todas.map(una);
    }

    /* Lo que hace falta de una partida. Pasivas y avisos, todos: dicen cómo está el personaje.
       Niveles, el primero y el último del suyo: los demás son de quien va con él.
       Zonas, la primera visita de cada personaje, la que había en cada aviso, y la primera y la última de la partida, que dicen quién ha entrado
       cuando el juego no lo nombra */
    function aligera({ empieza, lineas }, quien, pisadas) {
      const suyas = lineas.filter((l) => l.quien && l.quien === quien);
      const quedan = new Set([suyas[0], suyas.at(-1), lineas.find((l) => l.zona)]), zonas = new Set(pisadas.get(quien));
      let aqui;
      for (const l of lineas) {
        if (l.zona) { aqui = l; if (!zonas.has(l.zona)) quedan.add(l); zonas.add(l.zona); }
        else if (!l.quien) { quedan.add(l); if (l.aviso) quedan.add(aqui); }
      }
      quedan.add(aqui);
      if (quien) pisadas.set(quien, zonas);
      return empieza + lineas.filter((l) => quedan.has(l)).map((l) => l.texto).join("");
    }
    /* Lo que dice el registro entero, antes de decidir ninguna partida. Una prueba es una partida en la que algo no sale sin contar ninguna subida
       y le salen las cuentas a uno solo de los que suben. Seguro es quien tiene dos: una sola puede ser casualidad. De dos seguros que suben en la
       misma partida solo uno puede ser del jugador, y se queda el que tiene más pruebas. Y quien sube alguna vez en la misma partida que un único
       seguro es su acompañante y no un personaje. Así vuelven las partidas que eran de nadie y deja de salir el compañero al que el registro
       tomó por personaje antes de saber nada */
    function sabido(l) {
      const suben = l.map(({ lineas }) => [...new Set(lineas.filter((x) => x.quien).map((x) => x.quien))]), pruebas = new Map();
      l.forEach(({ lineas }, i) => {
        const suyo = cuentas(lineas) ? null : uno(suben[i].filter((n) => cuentas(lineas, n)));
        if (suyo) pruebas.set(suyo, (pruebas.get(suyo) ?? 0) + 1);
      });
      const seguros = new Set([...pruebas].filter(([, veces]) => veces > 1).map(([quien]) => quien)), menos = new Set(), acompañan = new Set();
      for (const s of suben) for (const a of s) for (const b of s) if (seguros.has(a) && seguros.has(b) && pruebas.get(a) > pruebas.get(b)) menos.add(b);
      for (const n of menos) seguros.delete(n);
      for (const s of suben) {
        const suyo = uno(s.filter((n) => seguros.has(n)));
        if (suyo) for (const n of s) if (n !== suyo) acompañan.add(n);
      }
      return { seguros, acompañan };
    }
    function todas() {
      if (escritas) return escritas;
      const l = partida.length ? [...cerradas, { empieza, lineas: partida }] : cerradas, { seguros, acompañan } = sabido(l);
      const dueños = decide(l, seguros, acompañan), pisadas = new Map();
      return (escritas = l.map((p, i) => aligera(p, dueños[i], pisadas)));
    }
    return {
      anota(trozo) {
        const lineas = (resto + trozo).split("\n");
        // La última puede estar a medias
        resto = lineas.pop();
        escritas = null;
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
