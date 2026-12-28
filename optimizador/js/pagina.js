/* La página del optimizador: junta el personaje, las cuentas y el árbol. Todo lo que sabe del jugador se queda en su navegador. */
(() => {
  const $ = (id) => document.getElementById(id), A = Arbol(ARBOL, PASIVAS), calculo = Calculo({ dibujo: ARBOL, pasivas: PASIVAS, ejercitos: EJERCITOS });
  const NOMBRE = { F: "Fuerza", D: "Destreza", I: "Inteligencia" }, GUARDADO = "aeon-optimizador-v1", TRAMOS_A_LA_VISTA = 6, DE_UNO_EN_UNO = 5;
  const crea = (etiqueta, clase, ...dentro) => { const e = document.createElement(etiqueta); if (clase) e.className = clase; e.append(...dentro.filter((x) => x !== null && x !== undefined && x !== false)); return e; };
  const boton = (texto, clase, alPulsar) => { const b = crea("button", clase, texto); b.type = "button"; b.onclick = alPulsar; return b; };
  const enLista = (l) => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " y " + l[l.length - 1];
  const puntosDe = (n) => `${n} ${n === 1 ? "punto" : "puntos"}`, efecto = (p) => p.txt.replace(/\n/g, ". ");

  /* ---------- Lo que se recuerda ---------- */
  // aProposito: el ejército lo ha escogido el jugador, y no la página. leido: de cuándo es el registro del que salen los personajes
  const NADA = { personajes: [], cual: 0, ejercito: null, aProposito: false, leido: null };
  let memoria = { ...NADA };
  try { memoria = { ...memoria, ...JSON.parse(localStorage.getItem(GUARDADO)) }; } catch { /* sin memoria se empieza de cero */ }
  const recuerda = () => { try { localStorage.setItem(GUARDADO, JSON.stringify(memoria)); } catch { /* navegación privada */ } };
  const pj = () => memoria.personajes[memoria.cual] ?? null;

  /* ---------- Ejércitos ---------- */
  const delMotor = (id) => EJERCITOS.builds[id], suClase = () => delMotor(memoria.ejercito).clase;
  const compatibles = (p) => ATLAS.clases.flatMap((c) => c.builds).filter((id) => !p || delMotor(id).clase === p.clase);
  // El que mejor casa con lo que ya tienes. Si varios comparten árbol, el que más mata andando
  function elegido(p) {
    const l = compatibles(p), pedido = new URLSearchParams(location.search).get("e");
    // Quien llega desde una guía quiere ese ejército
    if (l.includes(pedido)) return pedido;
    if (memoria.aProposito && l.includes(memoria.ejercito)) return memoria.ejercito;
    if (!p) return "bruja-tormenta";
    const casan = (id) => { const ruta = new Set(delMotor(id).ruta); return p.pasivas.filter((x) => ruta.has(x)).length + (ATLAS.builds[id].ascId === p.asc ? 1000 : 0); };
    return l.sort((a, b) => casan(b) - casan(a) || (ATLAS.builds[b].andando ?? 0) - (ATLAS.builds[a].andando ?? 0))[0] ?? null;
  }
  function pintaEjercitos() {
    const p = pj(), ids = compatibles(p);
    $("ejercito").replaceChildren(...ATLAS.clases.filter((c) => c.builds.some((id) => ids.includes(id))).map((c) => { const g = crea("optgroup", "", ...c.builds.map((id) => { const o = crea("option", "", `${ATLAS.builds[id].n} · ${ATLAS.builds[id].asc}`); o.value = id; return o; })); g.label = c.n; return g; }));
    if (memoria.ejercito) { $("ejercito").value = memoria.ejercito; $("llevas").max = delMotor(memoria.ejercito).ruta.length; }
  }

  /* ---------- El árbol ---------- */
  // camino: lo que se está viendo, seguir tal cual o devolver. paso: por cuál va de los que hay que dar para devolver
  let plan = null, camino = "tal", paso = 0, desplegado = false;
  const vista = () => plan[camino] ?? plan.tal, delCambio = () => (camino === "devolver" ? plan.devolver.pasos : []);
  // Antes del primer paso, lo que las cuentas dan por suyo: puede llevar alguna que el registro no trae
  const enElCambio = () => (paso ? pj().pasivas : plan.tal.ruta.slice(0, plan.tal.desde)), tuyas = () => pj()?.pasivas ?? [];
  const nombre = (id, siempre) => { const p = A.pasiva(id, claseActual()); return siempre ? [1, 2].includes(p.tipo) : p.es; };
  const claseActual = () => pj()?.clase ?? suClase();
  // Donde empieza el árbol. La Rastreadora puede comprar también desde el inicio de otra clase
  const inicios = () => [claseActual(), ...(delMotor(memoria.ejercito)?.op?.raices ?? [])].map((c) => A.clase(c).inicio);
  const lado = document.querySelector(".lado"), encimada = matchMedia("(min-width:981px)");
  const mapa = Mapa($("arbol"), { dibujo: ARBOL, alTocar: toca, sobre: dice, margen: () => ({ arriba: 96, abajo: encimada.matches ? 56 : 24, izquierda: encimada.matches ? lado.offsetWidth + 30 : 16, derecha: encimada.matches ? 40 : 16 }) });

  // Camino más corto desde lo que tienes. Los inicios de otras clases no se pueden cruzar
  function hasta(id) {
    const desde = [...inicios(), ...tuyas()], viene = new Map(desde.map((x) => [x, null]));
    for (const x of desde) { if (x === id) break; for (const v of mapa.vecinos.get(x) || []) if (!viene.has(v) && A.sePuedePoner(v)) { viene.set(v, x); desde.push(v); } }
    if (!viene.has(id)) return null;
    const l = [];
    for (let x = id; x !== null; x = viene.get(x)) l.unshift(x);
    return l;
  }
  // Al quitar una pasiva se van también las que colgaban de ella
  function sinElla(id) {
    const quedan = new Set(tuyas().filter((x) => x !== id)), unidas = new Set(), cola = inicios();
    for (const x of cola) for (const v of mapa.vecinos.get(x) || []) if (quedan.has(v) && !unidas.has(v)) { unidas.add(v); cola.push(v); }
    return tuyas().filter((x) => unidas.has(x));
  }
  const nuevas = (camino) => camino.filter((x) => !inicios().includes(x) && !tuyas().includes(x));
  function toca(id) {
    const p = pj() ?? aMano(0);
    if (p.pasivas.includes(id)) p.pasivas = sinElla(id); else { const l = hasta(id); if (!l) return; p.pasivas = [...p.pasivas, ...nuevas(l)]; }
    p.puntos = p.aMano ? p.pasivas.length : Math.max(p.puntos, p.pasivas.length);
    p.tocado = true;
    actualiza();
  }
  function dice(id, fijo) {
    const p = A.pasiva(id, claseActual()), tengo = tuyas().includes(id), l = tengo ? null : hasta(id), v = plan && vista(), lugar = v ? v.ruta.indexOf(id) + 1 : 0, faltan = l ? nuevas(l).length : 0;
    const cae = tengo ? tuyas().length - sinElla(id).length : 0, haz = tengo ? (cae > 1 ? `Quitarla, con ${cae - 1} que cuelgan de ella` : "Quitarla") : `Ponerla, ${puntosDe(faltan)}`;
    const pasos = plan ? delCambio() : [], cual = pasos.findIndex((x, i) => i >= paso && x.quita?.includes(id)), vuelve = pasos.findIndex((x, i) => i > cual && x.pon?.includes(id));
    const fuera = cual === paso ? "Devuélvela ahora" : `Devuélvela en el paso ${cual + 1}`, estado = [cual >= 0 ? fuera + (vuelve >= 0 ? `. Vuelve a ponerse en el paso ${vuelve + 1}` : "") : tengo ? "La tienes" : lugar ? `Punto ${lugar} de tu ruta` : l ? "Fuera de tu ruta" : "No se llega desde lo tuyo", v?.elegir[id] ? `${tengo ? "Cuenta como" : "Elige"} ${NOMBRE[v.elegir[id]]}` : ""].filter(Boolean).join(". ");
    return { camino: faltan > 1 ? l.slice(l.indexOf(nuevas(l)[0]) - 1) : [], contenido: [crea("b", "", p.es), crea("span", "menor", estado), p.txt && crea("p", "", p.txt), (tengo || l) && (fijo ? boton(haz, "boton chico", () => toca(id)) : crea("span", "menor", `Clic: ${haz[0].toLowerCase()}${haz.slice(1)}`))].filter(Boolean) };
  }

  /* ---------- El personaje ---------- */
  function aMano(n) {
    const p = { clase: suClase(), asc: ATLAS.builds[memoria.ejercito].ascId, nivel: null, puntos: n, pasivas: delMotor(memoria.ejercito).ruta.slice(0, n), ascendencia: [], aMano: true, entero: true };
    memoria.personajes = [p]; memoria.cual = 0;
    return p;
  }
  const comoSeLlama = (p) => { const c = PASIVAS.clases.find((x) => x.en === p.clase)?.es ?? "Clase desconocida"; return PASIVAS.ascendencias[p.asc]?.[0] ?? c; };

  // El registro se lee siempre a través del resumen común: del archivo o de lo que guardó otra página sale lo mismo
  function personajesDe(texto) { const registro = Registro(A); registro.lee(texto); return registro.personajes(); }
  async function leeArchivo(archivo) {
    if (!archivo) return;
    const resumen = Resumen(), lector = archivo.stream().pipeThrough(new TextDecoderStream()).getReader();
    avisa(`Leyendo ${archivo.name}…`);
    try { for (let leido = 0; ;) { const { value, done } = await lector.read(); if (done) break; resumen.anota(value); leido += value.length; if (archivo.size > 3e7) avisa(`Leyendo… ${Math.min(99, Math.round((leido / archivo.size) * 100))} %`); } } catch { return avisa("El navegador no ha podido abrir ese archivo. Prueba otra vez."); }
    const l = personajesDe(resumen.texto());
    if (!l.length) return avisa(resumen.texto() ? "Es el registro del juego, pero aún no dice qué personaje llevas. Sube un nivel, gasta el punto y vuelve a leerlo. Si juegas en grupo, mejor a solas." : "Ahí no hay ningún personaje. Tiene que ser Client.txt, de la carpeta logs del juego.");
    estrena(l, resumen.guarda() ?? new Date().toISOString());
  }
  function estrena(personajes, leido = null) {
    // Los tres números los escribió el jugador: al volver a leer, siguen con su personaje
    for (const p of personajes) {
      p.ficha ??= memoria.personajes.find((x) => x.id && x.id === p.id)?.ficha;
      if (p.ficha) p.ficha.con ??= p.pasivas;
    }
    memoria.leido = leido;
    memoria.personajes = personajes;
    memoria.cual = Math.max(0, personajes.findIndex((p) => compatibles(p).length));
    avisa(null);
    cambiaPersonaje(true);
  }
  function cambiaPersonaje(estreno) {
    camino = "tal"; desplegado = false;
    memoria.ejercito = elegido(pj());
    actualiza(true, estreno);
  }

  // Los tres números de la ficha, si están los tres
  const fichaDe = (p) => Object.keys(NOMBRE).every((k) => Number.isFinite(p?.ficha?.[k])) ? p.ficha : null;

  // A un resumen recortado le faltan las partidas más viejas. De quien no salga entero vale lo que ya se sabía, si se sabía algo
  const conLoSabido = (l) => [...l.map((p) => (p.entero ? p : memoria.personajes.find((x) => x.id === p.id) ?? p)), ...memoria.personajes.filter((x) => x.id && !l.some((p) => p.id === x.id))];
  // Lo último que se ha leído, aquí o en otra página de AEON. Lo que se puso a mano o con un código no se pisa
  function empieza() {
    const p = pj(), guardado = !p || p.cuando ? Resumen.lee() : null, l = guardado && guardado.cuando > (memoria.leido ?? "") ? personajesDe(guardado.texto) : [];
    if (l.length) return estrena(guardado.recortado ? conLoSabido(l) : l, guardado.cuando);
    memoria.ejercito = elegido(p);
    actualiza(true, !!p);
  }

  /* ---------- Cuentas ---------- */
  let espera = 0, turno = 0;
  function avisa(texto) { $("aviso").hidden = !texto; $("aviso").textContent = texto ?? ""; }
  async function actualiza(encuadra, estreno) {
    // Lo que se estuviera calculando ya no vale, aunque ahora no haya nada que calcular
    const mio = ++turno;
    clearTimeout(espera);
    document.body.classList.remove("calculando");
    const p = pj();
    // Si ha devuelto alguna pasiva desde que copió los tres números, ya no son los suyos
    if (p?.ficha?.con?.some((x) => !p.pasivas.includes(x))) delete p.ficha;
    recuerda();
    pintaPersonaje();
    pintaEjercitos();
    // El árbol se enciende ya: mientras lo recorre la chispa, da tiempo a hacer las cuentas
    if (encuadra && p) { plan = null; mapa.poner({ inicios: inicios(), tiene: p.pasivas, ruta: p.pasivas, nombre }); mapa.ver(); if (estreno) mapa.encender(); }
    const ocupado = (si) => { $("siguiente").ariaBusy = String(si); $("siguiente").inert = si; };
    if (!memoria.ejercito) { plan = null; pintaSinEjercito(p); return ocupado(false); }
    // Si va a tardar, se dice donde saldrá la nota. Casi siempre es inmediato
    ocupado(true);
    espera = setTimeout(() => { document.body.classList.add("calculando"); $("nota").textContent = "…"; $("nota-texto").textContent = "Buscando el mejor reparto para ti. Son unos segundos."; }, 160);
    let r;
    // Quien aún no puede seguir la ruta la ve desde el principio: lo que lleva puesto se devolverá
    const ya = p && !cerrada(p) ? p : { pasivas: [], puntos: 0 };
    try { r = await calculo.plan({ ejercito: memoria.ejercito, pasivas: ya.pasivas, puntos: ya.puntos, ficha: fichaDe(ya), segs: 0.9 }); } catch (e) { console.error(e); if (mio !== turno) return; clearTimeout(espera); return avisa("Las cuentas han fallado. Recarga la página y prueba otra vez."); }
    if (!r || mio !== turno) return; // ha habido otro cambio mientras tanto
    clearTimeout(espera);
    document.body.classList.remove("calculando");
    ocupado(false);
    plan = r;
    if (!plan.devolver || paso) camino = "tal";
    paso = 0;
    pinta(encuadra);
  }

  /* ---------- Pintar ---------- */
  function pintaPersonaje() {
    const p = pj(), hay = !!p && !p.aMano;
    $("entrar").hidden = hay; $("entrada").hidden = hay; $("ficha").hidden = !p; $("secundarias").hidden = !p; $("leido").hidden = !p?.cuando || !memoria.leido;
    if (!p) return;
    const varios = memoria.personajes.length > 1;
    $("nombre").hidden = varios; $("personajes").hidden = !varios;
    $("nombre").textContent = hay ? `${comoSeLlama(p)}, nivel ${p.nivel}` : comoSeLlama(p);
    if (memoria.leido) $("leido").textContent = `Registro leído el ${new Date(memoria.leido).toLocaleString("es-ES", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })}. Cuando subas, vuelve a leerlo.`;
    $("olvidar").textContent = p.cuando ? "Olvidar mi registro" : "Quitar este personaje";
    const libres = p.puntos - p.pasivas.length;
    $("puntos").textContent = `${puntosDe(p.pasivas.length)} en el árbol${hay ? libres ? ` y ${libres} sin gastar` : ", todos gastados" : ""}`;
    $("personajes").replaceChildren(...memoria.personajes.map((x, i) => { const o = crea("option", "", `${comoSeLlama(x)}, nivel ${x.nivel}`); o.value = i; o.selected = i === memoria.cual; return o; }));
    ponBarra(p.pasivas.length);
  }
  function ponBarra(n) { $("llevas").value = n; $("llevas-v").textContent = $("llevas").value; $("llevas").style.setProperty("--p", ($("llevas").value / $("llevas").max) * 100 + "%"); }
  function pintaSinEjercito(p) {
    $("siguiente").replaceChildren(crea("p", "", `Todavía no hemos calculado ningún ejército para ${PASIVAS.clases.find((c) => c.en === p.clase)?.es ?? "esa clase"}. Estas son las clases que ya lo tienen: ${ATLAS.clases.map((c) => c.n).join(", ")}.`));
    for (const id of ["devolver", "despues", "ascendencia", "atributos", "al-juego"]) $(id).hidden = true;
    $("caja-ejercito").hidden = true;
    $("nota").textContent = "?"; $("nota-texto").textContent = "";
  }

  // «Atributo: Destreza» dice más que «Atributo»
  const seLlama = (id, v) => { const p = A.pasiva(id, claseActual()); return p.tipo === 4 ? `Atributo: ${NOMBRE[v.elegir[id]]}` : p.es; };
  const queDa = (id) => { const p = A.pasiva(id, claseActual()); return p.tipo === 3 ? "Hueco para una joya. Cuenta con un zafiro raro con daño y velocidad de esbirros." : p.tipo === 4 ? "+5 a ese atributo." : efecto(p) + "."; };
  const suma = (g) => (g >= 0.0005 ? `+${(g * 100).toLocaleString("es-ES", { maximumFractionDigits: g < 0.02 ? 1 : 0 })}\u00a0%` : "");

  function pinta(encuadra) {
    const p = pj(), v = vista(), pasos = delCambio(), { quita = [], pon: ahora } = pasos[paso] ?? {}, otra = cerrada(p), libres = plan.libres;
    // Lo que se tiene, sin lo que toca devolver. En mitad de un cambio aún quedan pasivas que se devolverán más tarde
    const tiene = pasos.length ? enElCambio().filter((x) => !quita.includes(x)) : otra ? p?.pasivas ?? [] : v.ruta.slice(0, v.desde), n = tiene.length, puestas = new Set(tiene);
    const toca = pasos.length ? ahora ?? [] : otra ? [] : v.ruta.slice(n, n + Math.max(1, libres)), despues = v.ruta.filter((x) => !puestas.has(x) && !toca.includes(x));
    $("caja-ejercito").hidden = false;
    for (const id of ["despues", "al-juego"]) $(id).hidden = false;
    mapa.poner({ inicios: inicios(), tiene, ruta: [...tiene, ...toca, ...despues], hoy: toca.length, quita, nombre });
    document.querySelector(".leyenda .fuera").hidden = !quita.length;
    if (encuadra) mapa.ver();
    document.querySelector("#arbol canvas[tabindex]").setAttribute("aria-label", `Árbol de pasivas con ${puntosDe(n)} puestos y la ruta hasta ${v.ruta.length}. Lo mismo está escrito en la lista.`);

    /* La nota: tu árbol frente al mejor reparto que conocemos con los mismos puntos */
    if (p) {
      $("nota").textContent = otra ? "?" : v.nota.ahora; $("orbe").style.setProperty("--nivel", otra ? "0%" : v.nota.ahora + "%");
      $("nota-texto").textContent = !n || otra ? "" : `${pasos.length ? `Así quedará tu árbol, sobre 100, con tus ${puntosDe(plan.puntos)}` : `Tu árbol sobre 100, frente al mejor reparto de ${puntosDe(p.pasivas.length)} que conocemos`}. Si sigues la ruta, acabas en ${v.nota.final}.`;
    }

    /* Lo que toca */
    const caja = [], enElArbol = (ids) => boton("Ver en el árbol", "enlace", () => { mapa.ver(ids); $("arbol").scrollIntoView({ block: "nearest", behavior: "smooth" }); });
    // Hasta cinco se dicen aquí. Si son más, como al rehacer el árbol, van por tramos en la lista de abajo
    const una = (ids, da) => crea("ol", "toca", ...ids.map((id) => crea("li", "", crea("b", "", seLlama(id, v)), da && crea("p", "", queDa(id)))));
    if (pasos.length) {
      const haz = quita.length ? quita : toca, ultimo = paso === pasos.length - 1;
      caja.push(crea("p", "cuando", `Paso ${paso + 1} de ${pasos.length}`), crea("p", "", crea("b", "", `${quita.length ? "Devuelve" : "Pon"} ${puntosDe(haz.length)}.`), quita.length ? " Están tachados en el árbol." : ultimo ? "" : " Es el camino nuevo hasta lo que conservas."));
      if (haz.length <= DE_UNO_EN_UNO) caja.push(una(haz, !quita.length)); else if (!quita.length) caja.push(crea("p", "", "Laten en el árbol. Abajo los tienes en orden, por tramos."));
      caja.push(crea("div", "botones", boton(quita.length ? "Ya los he devuelto" : "Ya los he puesto", "boton chico", avanza), enElArbol(haz)));
    } else if (otra) { /* Lo cuenta el primer aviso: ahí todavía no puede poner ningún punto */ }
    else if (!toca.length) caja.push(crea("p", "", "No te queda ningún punto que poner en esta ruta."));
    else {
      caja.push(crea("p", "cuando", !p ? `Si empiezas de cero con ${/a$/.test(claseES()) && claseES() !== "Druida" && claseES() !== "Duelista" ? "una" : "un"} ${claseES()}, lo primero` : libres > 1 ? `Tienes ${puntosDe(libres)} para poner` : libres === 1 ? "Tienes un punto para poner" : "El siguiente, en cuanto subas de nivel"));
      caja.push(toca.length <= DE_UNO_EN_UNO ? una(toca, true) : crea("p", "", "Laten en el árbol. Abajo los tienes en orden, por tramos."));
      caja.push(crea("div", "botones", boton(toca.length > 1 ? "Ya los he puesto" : "Ya lo he puesto", "boton chico", () => pon(toca)), enElArbol(toca)));
    }
    for (const [i, texto] of avisos(p).entries()) caja.push(crea("p", otra && !i ? "" : "menor", texto));
    $("siguiente").replaceChildren(...caja);
    // La ficha «A tu nivel» de su guía, que coge de aquí el nivel del personaje. El Escudero no la tiene todavía
    const { clase, campana } = ATLAS.builds[memoria.ejercito];
    Object.assign($("guia"), { href: `../guias/clases/${clase}.html#${memoria.ejercito}${campana === null ? "" : "-nivel"}`, textContent: campana === null ? "Ver la guía entera" : "Tu guía, a tu nivel" });

    // La lista de después empieza donde acaba lo que ya se ha dicho arriba
    const dicho = new Set(otra ? [] : toca.length > DE_UNO_EN_UNO ? tiene : [...tiene, ...toca]), falta = v.ruta.findIndex((x, i) => i >= v.desde && !dicho.has(x));
    pintaPasos(v, falta < 0 ? v.ruta.length : falta);
    pintaOpciones();
    pintaAscendencia(p);
    pintaAtributos(v, p);
    $("nombre-archivo").textContent = nombreArchivo();
  }
  const claseES = () => PASIVAS.clases.find((c) => c.en === claseActual()).es;
  const cerrada = (p) => Plan.cerrada(ATLAS.builds[memoria.ejercito], delMotor(memoria.ejercito), p?.asc);
  function avisos(p) {
    const b = ATLAS.builds[memoria.ejercito], l = [], otra = cerrada(p);
    if (otra) l.push(`Esta ruta empieza en la zona de la ${PASIVAS.clases.find((c) => c.en === otra).es}, y ahí ${p?.asc ? `solo puede comprar la ${b.asc}. Con tu ascendencia no la puedes seguir.` : "no puedes comprar hasta tu primera ascendencia. Hasta ese día, pon los puntos cerca de tu inicio: luego se devuelven."}`);
    // En mitad de un cambio es normal que sobren puntos
    if (!p || delCambio().length) return l;
    if (!p.entero && !p.tocado && p.pasivas.length < p.nivel - 1) l.push("El registro no llega al principio de este personaje y faltan pasivas. Toca en el árbol las que tengas.");
    else if (p.nivel && p.puntos > p.pasivas.length + 3) l.push(`Según el registro tienes ${p.puntos - p.pasivas.length} puntos sin gastar. Si en el juego no es así, toca en el árbol las pasivas que falten.`);
    if (p.nivel && p.entero && !p.tocado && p.pasivas.length > p.nivel - 1 + p.misiones + (p.concedidos ?? 0)) l.push("Llevas más pasivas que puntos. Las que sobran serán del otro set de armas: tócalas en el árbol para quitarlas de la cuenta.");
    if (plan.supuestas.length) l.push(`Para que todo quede unido hemos añadido ${puntosDe(plan.supuestas.length)} que el registro no trae.`);
    if (!otra && p.asc && p.asc !== b.ascId) l.push(`Esta ruta se calculó para ${b.asc}. El árbol te sirve igual, pero la guía cuenta con esa ascendencia.`);
    return l;
  }

  // Un paso del cambio, hecho. Las cuentas no se repiten hasta el último: a mitad saldría otro plan
  function avanza() {
    const p = pj(), { quita = [], pon: puestas = [] } = delCambio()[paso];
    p.pasivas = [...enElCambio().filter((x) => !quita.includes(x)), ...puestas];
    p.tocado = true;
    if (++paso === delCambio().length) return actualiza();
    recuerda();
    pintaPersonaje();
    pinta();
  }
  function pon(ids) {
    const p = pj() ?? aMano(0);
    p.pasivas = [...p.pasivas, ...ids.filter((x) => !p.pasivas.includes(x))];
    p.puntos = Math.max(p.puntos, p.pasivas.length);
    p.tocado = true;
    actualiza();
  }

  // Los tramos que quedan después de lo que toca ahora. Uno a medias empieza donde lo dejas
  let dichos = 0;
  function pintaPasos(v, hechos = dichos) {
    dichos = hechos;
    const resto = v.ruta.length - hechos, todos = v.tramos.filter((t) => t.a > hechos).map((t) => ({ ...t, de: Math.max(t.de, hechos + 1) })), l = desplegado ? todos : todos.slice(0, TRAMOS_A_LA_VISTA);
    $("despues").hidden = !resto;
    $("quedan").textContent = puntosDe(resto);
    $("pasos").replaceChildren(...l.map((t) => {
      const ids = v.ruta.slice(t.de - 1, t.a), atributos = ids.filter((id) => v.elegir[id]), cuantos = Object.entries(NOMBRE).map(([k, n]) => [atributos.filter((id) => v.elegir[id] === k && id !== t.meta).length, n]).filter(([c]) => c);
      const li = crea("li", "renglon", crea("span", "tramo", t.de === t.a ? String(t.a) : `${t.de} a ${t.a}`), crea("div", "", crea("b", "", seLlama(t.meta, v)), crea("p", "", queDa(t.meta)), cuantos.length > 0 && crea("p", "menor", `De camino, atributos: ${cuantos.map(([c, n]) => `${c} a ${n}`).join(", ")}.`)), crea("span", "suma", suma(t.gana)), boton("Ver", "enlace", () => mapa.ver(ids)));
      li.querySelector("button").setAttribute("aria-label", `Ver ${seLlama(t.meta, v)} en el árbol`);
      li.onpointerenter = () => mapa.senalar(ids);
      li.onpointerleave = () => mapa.senalar();
      return li;
    }));
    const faltan = todos.length - TRAMOS_A_LA_VISTA;
    $("mas").hidden = faltan <= 0;
    $("mas").textContent = desplegado ? "Ver menos" : `Ver los otros ${faltan} tramos`;
  }

  function pintaOpciones() {
    const d = plan.devolver, t = plan.tal;
    // Quien aún no puede comprar en esa ruta no gana nada devolviendo puntos hoy. Y a mitad del cambio ya está decidido
    $("devolver").hidden = !d || !!cerrada(pj()) || paso > 0;
    if ($("devolver").hidden) return;
    const alFinal = d.nota.final - t.nota.final, ya = d.nota.ahora - t.nota.ahora, compensa = alFinal >= 3 || (ya >= 8 && d.quita.length <= 6), cuantos = puntosDe(d.quita.length);
    $("veredicto").textContent = compensa ? `Te compensa devolver ${cuantos}. El precio en oro te lo dice el juego antes de confirmar.` : `No hace falta. Devolver ${cuantos} apenas cambia nada: sigue desde donde estás.`;
    const opcion = (cual, titulo, x, buena) => {
      const medida = (n, v, s) => { const div = crea("div", "", crea("dt", "", n), crea("dd", "", String(v))); div.style.cssText = `--v:${v}%;--s:var(${s})`; return div; }, activa = camino === cual;
      const b = boton(activa ? "Es lo que ves" : "Ver este camino", "boton chico hueco", () => { camino = cual; pinta(); $("siguiente").scrollIntoView({ block: "center", behavior: "smooth" }); });
      b.disabled = activa;
      return crea("article", `opcion${buena ? " recomendada" : ""}${activa ? " activa" : ""}`, crea("h3", "", titulo), crea("dl", "medidas", medida("Ahora", x.nota.ahora, "--laton"), medida("Al terminar", x.nota.final, "--oro")), b);
    };
    $("opciones").replaceChildren(opcion("tal", "Seguir como vas", t, !compensa), opcion("devolver", `Devolver ${cuantos}`, d, compensa));
  }

  // Los ocho puntos de ascendencia de la guía, y por dónde vas. El registro también los trae
  function pintaAscendencia(p) {
    const l = delMotor(memoria.ejercito).ascendencia, suya = !p?.asc || p.asc === ATLAS.builds[memoria.ejercito].ascId, tiene = new Set(p?.ascendencia ?? []), total = l.reduce((s, x) => s + x[4], 0);
    $("ascendencia").hidden = !suya;
    if (!suya) return;
    $("van").textContent = `${l.filter((x) => tiene.has(x[0])).reduce((s, x) => s + x[4], 0)} de ${total} puntos`;
    let punto = 0, desde = 1;
    $("pasos-ascendencia").replaceChildren(...l.flatMap(([clave, n, txt, notable, gasta]) => {
      punto += gasta;
      if (!notable) return [];
      const li = crea("li", `renglon${tiene.has(clave) ? " hecha" : ""}`, crea("span", "tramo", desde === punto ? String(punto) : `${desde} y ${punto}`), crea("div", "", crea("b", "", n), txt && crea("p", "", txt + ".")), tiene.has(clave) && crea("span", "estado firme", "La tienes"));
      desde = punto + 1;
      return [li];
    }));
  }

  function pintaAtributos(v, p) {
    $("atributos").hidden = !v.atributos;
    if (!v.atributos) return;
    for (const k of Object.keys(NOMBRE)) if (document.activeElement !== $("tiene-" + k)) $("tiene-" + k).value = p?.ficha?.[k] ?? "";
    // Fuerza y Destreza, punto a punto. La Inteligencia, que es lo demás, basta con decirla
    const lugares = (k) => v.ruta.map((id, i) => [id, i + 1]).filter(([id, i]) => i > v.desde && v.elegir[id] === k).map(([, i]) => i), dicho = ["F", "D"].map((k) => [NOMBRE[k], lugares(k)]).filter(([, l]) => l.length).map(([n, l]) => `${n} en ${l.length > 1 ? "los puntos" : "el punto"} ${enLista(l)}`);
    $("elige").textContent = dicho.length ? `Elige ${enLista(dicho)}.${lugares("I").length ? " En los demás, Inteligencia." : ""}` : lugares("I").length ? "Elige Inteligencia en todos los nodos de atributo que te quedan." : "No te quedan nodos de atributo en la ruta.";
    // Lo que se eligió en los que ya tiene no sale en el registro. Se dice con qué contamos, para que lo compruebe
    const puestos = Object.keys(NOMBRE).map((k) => [v.ruta.slice(0, v.desde).filter((id) => v.elegir[id] === k).length, NOMBRE[k]]).filter(([c]) => c).map(([c, n]) => `${c} en ${n}`);
    $("de-ficha").textContent = v.conFicha
      ? `${puestos.length ? `Desde que copiaste estos números contamos con que has puesto ${enLista(puestos)}. ` : ""}Si cambias de equipo, cópialos otra vez.`
      : `Copia los tres números de tu ficha del juego, que se abre con la tecla C, y ajustamos la cuenta a tu equipo.${puestos.length ? ` Sin ellos contamos con que, de los nodos de atributo que ya tienes, pusiste ${enLista(puestos)}.` : ""}`;
    const ETAPA = { campana: "En campaña", mapas: "En mapas", final: "Al final" }, etapas = Object.entries(v.atributos);
    $("cuenta-atributos").replaceChildren(...etapas.map(([e, x]) => {
      const falta = Object.keys(NOMBRE).filter((k) => x.equipo[k] > 0).map((k) => `${x.equipo[k]} de ${NOMBRE[k]}`);
      return crea("li", "renglon", crea("div", "", crea("b", "", ETAPA[e]), crea("p", "", `Te hacen falta ${enLista(Object.keys(NOMBRE).map((k) => `${x.pide[k]} de ${NOMBRE[k]}`))}.`), crea("p", "menor", falta.length ? `Con los nodos no llegas: busca ${enLista(falta)} en el equipo.` : "Con lo que tienes y los nodos de la ruta, llegas.")));
    }));
  }

  /* ---------- Al juego ---------- */
  const nombreArchivo = () => `${ATLAS.builds[memoria.ejercito].n}, tu ruta`;
  const carga = (id) => window.JUEGO?.[id] ? Promise.resolve() : new Promise((bien, mal) => { const s = crea("script"); s.src = `datos/juego/${id}.js`; s.onload = bien; s.onerror = mal; document.head.append(s); });
  async function archivo() {
    const id = memoria.ejercito, v = vista(), total = v.ruta.length;
    await carga(id);
    const f = JUEGO[id], tramo = (k) => v.tramos.find((t) => k >= t.de && k <= t.a), pasivas = v.ruta.map((x, i) => {
      const t = tramo(i + 1), lineas = [`<gold>{Punto ${i + 1} de ${total}}`, t ? `Tramo: ${seLlama(t.meta, v)}` : "Ya la tenías"];
      if (v.elegir[x] && t) lineas.push(`Elige ${NOMBRE[v.elegir[x]]}`);
      return { id: A.clave(x), additional_text: lineas.join("\n") };
    });
    return JSON.stringify({ ...f, name: `${nombreArchivo()} (${claseES()}, ${ATLAS.builds[id].asc})`, description: `Ruta calculada a partir de ${puntosDe(v.desde)}. ${f.description}`, passives: [...pasivas, ...f.passives] }, null, 1);
  }
  async function baja() {
    const texto = await archivo(), nombre = `${memoria.ejercito}-tu-ruta.build`;
    if (window.showSaveFilePicker) {
      // En Chrome y Edge se guarda directamente en la carpeta que mira el juego, y la próxima vez se abre ahí
      try {
        const sitio = await showSaveFilePicker({ id: "aeon-build", startIn: "documents", suggestedName: nombre, types: [{ description: "Planificador de Path of Exile 2", accept: { "application/json": [".build"] } }] }), w = await sitio.createWritable();
        await w.write(texto); await w.close();
        return avisa("Guardado. Si está en la carpeta BuildPlanner, el juego ya lo tiene.");
      } catch (e) { if (e.name === "AbortError") return; }
    }
    const a = crea("a"); a.href = URL.createObjectURL(new Blob([texto], { type: "application/json" })); a.download = nombre; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  /* ---------- Controles ---------- */
  $("archivo").onchange = (e) => { leeArchivo(e.target.files[0]); e.target.value = ""; };
  addEventListener("dragover", (e) => { e.preventDefault(); $("soltar").classList.add("encima"); });
  for (const s of ["dragleave", "drop"]) addEventListener(s, () => $("soltar").classList.remove("encima"));
  addEventListener("drop", (e) => { e.preventDefault(); leeArchivo(e.dataTransfer.files[0]); });
  $("usar-codigo").onclick = async () => { try { estrena([await deCodigo($("codigo").value, A)]); $("codigo").value = ""; } catch (e) { avisa(e.message); } };
  $("llevas").oninput = () => { aMano(+$("llevas").value); actualiza(); };
  $("personajes").onchange = (e) => { memoria.cual = +e.target.value; cambiaPersonaje(true); };
  $("ejercito").onchange = (e) => {
    memoria.ejercito = e.target.value; memoria.aProposito = true; camino = "tal";
    // A mano, los puntos son los primeros de la ruta. Los que se hayan tocado uno a uno se respetan si la clase es la misma
    const p = pj(); if (p?.aMano && (!p.tocado || p.clase !== suClase())) aMano(p.tocado ? 0 : p.pasivas.length);
    actualiza(true);
  };
  // Olvidar borra también el resumen que comparten las páginas. Al quitar un personaje puesto a mano vuelven los del registro, si los hay
  $("olvidar").onclick = () => { if (pj()?.cuando) Resumen.olvida(); memoria = { ...NADA }; camino = "tal"; empieza(); };
  $("mas").onclick = () => { desplegado = !desplegado; pintaPasos(vista()); };
  // Se guarda cada número según se escribe. La cuenta no los usa hasta que están los tres
  for (const k of Object.keys(NOMBRE)) $("tiene-" + k).onchange = (e) => { const p = pj() ?? aMano(0), f = { ...p.ficha }; if (e.target.value === "") delete f[k]; else f[k] = +e.target.value; p.ficha = { ...f, con: p.pasivas }; actualiza(); };
  $("bajar").onclick = baja;

  ponBarra(0);
  empieza();
})();
