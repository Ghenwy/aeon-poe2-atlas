/* Reconstruye los personajes a partir de Client.txt, el registro que escribe el juego.
   Solo mira cuatro mensajes suyos: pasiva puesta, pasiva quitada, subida de nivel y puntos de misión. El chat se salta sin leerlo.
   El nombre del personaje se usa para juntar sus partidas y no sale de aquí. Si el texto viene del resumen común (portal/js/resumen.js), en su lugar hay
   un número que no cambia, y ese sí se da: sirve para reconocerlo al volver a leer. No necesita navegador, así que también le sirve a PathFinder.

   const registro = Registro(A);          A: el árbol de js/datos.js
   registro.lee(trozo);                   tantas veces como haga falta, aunque corte una línea por la mitad
   registro.personajes();                 del último que se jugó al primero, también quien aún no ha puesto ninguna pasiva */
function Registro(A) {
  const PONE = "Successfully allocated passive skill id: ", QUITA = "Successfully unallocated passive skill id: ";
  const NIVEL = /^: (\S+) \((.+)\) (?:es ahora nivel|is now level) (\d+)/;
  // Los de set de armas llegan en otra línea, a la vez, y no son puntos de más
  const MISION = /^: (?:Has recibido|You have received) (\d+) (?:puntos de habilidades pasivas|Passive Skill Points)\.$/i;
  const porNombre = new Map();
  let resto = "", partida = nueva(), sueltos = 0;

  // suben: todos los que suben de nivel en la partida. En grupo el juego nombra también a quien va contigo
  function nueva() { return { nombre: null, clase: null, nivel: 0, primero: 0, misiones: 0, cambios: [], cuando: null, suben: new Map() }; }

  function linea(texto) {
    // «fecha hora número código [INFO Client 123] mensaje». Lo que escribe un jugador lleva delante su nombre o su canal
    const corte = texto.indexOf("] ");
    if (corte < 0 || !/\[(?:INFO|DEBUG) Client \d+$/.test(texto.slice(0, corte))) return;
    const mensaje = texto.slice(corte + 2), pone = mensaje.startsWith(PONE);
    if (pone || mensaje.startsWith(QUITA)) {
      partida.cambios.push([pone, mensaje.slice((pone ? PONE : QUITA).length).split(",")[0].trim()]);
      partida.cuando = texto.slice(0, 19);
    } else if (mensaje.startsWith("Connected to ") && mensaje.includes(".login.")) cierra();
    else if (mensaje.startsWith(": ")) {
      const sube = mensaje.match(NIVEL), mision = !sube && mensaje.match(MISION);
      if (mision) partida.misiones += +mision[1];
      if (!sube) return;
      // De quién es la partida se decide al cerrarla, cuando ya han salido todos
      partida.suben.set(sube[1], { primero: +sube[3], ...partida.suben.get(sube[1]), clase: sube[2], nivel: +sube[3], cuando: texto.slice(0, 19) });
    }
  }

  // Quien entra solo a recolocar puntos no sube de nivel, y el juego no dice su nombre. Se busca a quién le cuadran los cambios
  function dueño() {
    let mejor = null, tope = 0;
    for (const p of porNombre.values()) {
      const suyas = new Set(p.pasivas);
      let cuadran = 0;
      for (const [pone, clave] of partida.cambios) {
        const id = A.id(clave);
        if (id === undefined) continue;
        if (pone ? !suyas.has(id) && A.vecinos[id].some((v) => suyas.has(v)) : suyas.has(id)) cuadran++;
        pone ? suyas.add(id) : suyas.delete(id);
      }
      if (cuadran > tope || (cuadran && cuadran === tope && p.cuando > mejor.cuando)) [mejor, tope] = [p, cuadran];
    }
    return mejor;
  }

  // La partida es del primero que sube de los personajes que ya se conocen o, si no hay ninguno, del primero que sube
  function nombra(s) {
    const nombres = [...s.suben.keys()], nombre = nombres.find((n) => porNombre.has(n)) ?? nombres[0];
    if (!nombre) return;
    const { clase, nivel, primero, cuando } = s.suben.get(nombre);
    Object.assign(s, { nombre, clase, nivel, primero, cuando: cuando > (s.cuando ?? "") ? cuando : s.cuando });
  }

  function cierra() {
    const s = partida;
    nombra(s);
    partida = nueva();
    if (!s.nombre && !s.cambios.length) return;
    let p = s.nombre ? porNombre.get(s.nombre) : porNombre.size ? dueño.call(null, (partida = s)) : null;
    partida = nueva();
    if (!p) {
      if (!s.nombre) { sueltos += s.cambios.length; return; }
      porNombre.set(s.nombre, (p = { clase: null, nivel: 0, primero: s.primero, misiones: 0, pasivas: new Set(), ascendencia: new Set(), desconocidas: new Set() }));
    }
    if (s.clase) p.clase = s.clase;
    p.nivel = Math.max(p.nivel, s.nivel);
    p.misiones += s.misiones;
    p.cuando = s.cuando ?? p.cuando;
    // Al rehacer el árbol el juego repite líneas. Importa cómo queda cada pasiva, no cuántas veces sale
    for (const [pone, clave] of s.cambios) {
      const id = A.id(clave), donde = id !== undefined ? p.pasivas : clave.startsWith("Ascendancy") ? p.ascendencia : p.desconocidas;
      pone ? donde.add(id ?? clave) : donde.delete(id ?? clave);
    }
  }

  return {
    lee(trozo) {
      const lineas = (resto + trozo).split("\n");
      resto = lineas.pop();
      for (const l of lineas) linea(l.endsWith("\r") ? l.slice(0, -1) : l);
    },
    personajes() {
      if (resto) { linea(resto); resto = ""; }
      cierra();
      return [...porNombre].map(([nombre, p]) => {
        const ascendencia = [...p.ascendencia], { clase, asc } = A.quien(p.clase, ascendencia), pasivas = [...p.pasivas], concedidos = ascendencia.reduce((s, c) => s + A.concede(c), 0);
        return { id: /^[0-9a-f]{16}$/.test(nombre) ? nombre : null, clase, asc, nivel: p.nivel, misiones: p.misiones, concedidos, puntos: Math.max(p.nivel - 1 + p.misiones + concedidos, pasivas.length), pasivas, ascendencia, cuando: p.cuando, entero: p.primero <= 2, desconocidas: p.desconocidas.size };
      }).filter((p) => p.puntos).sort((a, b) => (a.cuando < b.cuando ? 1 : -1));
    },
    // Cambios de alguien que no se ha podido reconocer
    sueltos: () => sueltos,
  };
}
if (typeof module !== "undefined") module.exports = Registro;
