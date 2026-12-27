/* El árbol de pasivas que se toca. Dos lienzos: debajo, el árbol entero en piedra; encima, lo tuyo.

   const mapa = Mapa(caja, { dibujo, alTocar(id), sobre(id), margen() })
     alTocar: han pulsado una pasiva. sobre: qué texto enseñar al señalarla, o null
     margen: lo que tapa la página por cada lado, en píxeles: { arriba, abajo, izquierda, derecha }
   mapa.poner({ inicios, tiene, ruta, hoy, quita, nombre })   lo que hay que dibujar. ruta: primero lo que se tiene, después las «hoy» que tocan, y el resto
   mapa.encender()      enciende el recorrido desde el inicio, en el orden en que se puso
   mapa.ver(ids)        lleva la cámara hasta esas pasivas. Sin nada, enseña todo lo tuyo
   mapa.senalar(ids)    marca unas pasivas mientras las señalas en la lista */
function Mapa(caja, { dibujo, alTocar, sobre, margen }) {
  const TAU = Math.PI * 2, RADIO = [31, 52, 74, 50, 31, 96], ATRIBUTO = 4, INICIO = 5, OCULTA = 7;
  const [fondo, vivo] = caja.querySelectorAll("canvas"), f = fondo.getContext("2d"), v = vivo.getContext("2d"), globo = caja.querySelector(".globo");
  const quieto = matchMedia("(prefers-reduced-motion: reduce)"), css = getComputedStyle(document.documentElement), color = (n) => css.getPropertyValue(n).trim();
  const ORO = color("--oro"), ALMA = color("--alma"), HUESO = color("--hueso"), CENIZA = color("--ceniza"), NOCHE = color("--noche"), BRASA = color("--brasa");
  const [apagado, encendido] = ["nodo_off", "nodo_on"].map((n) => Object.assign(new Image(), { src: `../portal/img/ui/${n}.webp`, onload: () => repinta(true) }));

  // Las que solo puede comprar un Oráculo no se dibujan: ninguno de los ejércitos las usa
  const nodos = Object.entries(dibujo.n).filter(([, n]) => !n[OCULTA]).map(([id, n]) => ({ id: +id, x: n[0], y: n[1], tipo: n[2], grupo: n[5], orbita: n[6] })), por = new Map(nodos.map((n) => [n.id, n])), aristas = [], vecinos = new Map(nodos.map((n) => [n.id, []]));
  for (let i = 0; i < dibujo.e.length; i += 2) {
    const a = por.get(dibujo.e[i]), b = por.get(dibujo.e[i + 1]);
    if (!a || !b) continue;
    aristas.push([a, b]);
    vecinos.get(a.id).push(b.id);
    vecinos.get(b.id).push(a.id);
  }
  // Recta, o arco cuando las dos comparten órbita. hasta: qué parte del tramo se dibuja, desde a
  function traza(c, a, b, hasta = 1) {
    const g = a.grupo === b.grupo && a.orbita === b.orbita && a.orbita > 0 && dibujo.g[a.grupo];
    c.moveTo(a.x, a.y);
    if (!g) { c.lineTo(a.x + (b.x - a.x) * hasta, a.y + (b.y - a.y) * hasta); return; }
    const [cx, cy] = g, i = Math.atan2(a.y - cy, a.x - cx);
    let d = Math.atan2(b.y - cy, b.x - cx) - i;
    while (d > Math.PI) d -= TAU;
    while (d < -Math.PI) d += TAU;
    c.arc(cx, cy, Math.hypot(a.x - cx, a.y - cy), i, i + d * hasta, d < 0);
  }
  const lineas = new Path2D(), puntos = new Path2D();
  for (const [a, b] of aristas) traza(lineas, a, b);
  for (const n of nodos) { const r = RADIO[n.tipo]; puntos.moveTo(n.x + r, n.y); puntos.arc(n.x, n.y, r, 0, TAU); }

  /* ---------- Cámara ---------- */
  let W = 0, H = 0, dpr = 1, cam = { x: 0, y: 0, z: 0.05 }, meta = { ...cam }, minimo = 0.02, pedido = 0, sucio = true, visible = true;
  const MAXIMO = 0.5, limita = (z) => Math.max(minimo, Math.min(MAXIMO, z));
  function mide() {
    const r = caja.getBoundingClientRect();
    if (!r.width) return;
    const encuadra = !W || !movida;
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    for (const c of [fondo, vivo]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    minimo = Math.min(W, H) / 27500;
    if (encuadra) ver(null, true);
    repinta(true);
  }
  let movida = false; // si el jugador ha movido el árbol, cambiar el tamaño de la ventana no se lo recoloca
  function ver(ids, alMomento) {
    movida = !!ids?.length;
    const l = (ids?.length ? ids : [...estado.inicios, ...estado.ruta]).map((id) => por.get(id)).filter(Boolean);
    if (!l.length) { meta = { x: 0, y: 0, z: minimo }; } else {
      const xs = l.map((n) => n.x), ys = l.map((n) => n.y), aire = ids?.length ? 900 : 420, [x0, x1, y0, y1] = [Math.min(...xs) - aire, Math.max(...xs) + aire, Math.min(...ys) - aire, Math.max(...ys) + aire];
      const m = margen(), z = limita(Math.min((W - m.izquierda - m.derecha) / (x1 - x0), (H - m.arriba - m.abajo) / (y1 - y0)));
      meta = { x: (x0 + x1) / 2 - (m.izquierda - m.derecha) / 2 / z, y: (y0 + y1) / 2 - (m.arriba - m.abajo) / 2 / z, z };
    }
    if (alMomento || quieto.matches) cam = { ...meta };
    esconde();
    repinta(true);
  }
  function acerca(factor, px = W / 2, py = H / 2) {
    movida = true;
    const z = limita(meta.z * factor), x = cam.x + (px - W / 2) / cam.z, y = cam.y + (py - H / 2) / cam.z;
    meta = { x: x - (px - W / 2) / z, y: y - (py - H / 2) / z, z };
    if (quieto.matches) cam = { ...meta };
    repinta(true);
  }
  const encima = (px, py) => {
    const x = cam.x + (px - W / 2) / cam.z, y = cam.y + (py - H / 2) / cam.z, roce = 10 / cam.z;
    let mejor = null, cerca = Infinity;
    for (const n of nodos) { const d = Math.hypot(n.x - x, n.y - y) - (estado.orden.has(n.id) ? 24 : 0); if (d < cerca && d < RADIO[n.tipo] + roce && n.tipo !== INICIO) { cerca = d; mejor = n.id; } }
    return mejor;
  };

  /* ---------- Dibujo ---------- */
  const EJES = ["x", "y", "z"];
  let estado = { inicios: [], tiene: new Set(), ruta: [], orden: new Map(), hoy: 0, quita: new Set(), nombre: () => "" }, senaladas = new Set(), camino = [], prende = null;
  function repinta(todo) { if (todo) sucio = true; if (!pedido && visible) pedido = requestAnimationFrame(pinta); }

  function prepara(c) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); const s = cam.z * dpr; c.setTransform(s, 0, 0, s, (W / 2) * dpr - cam.x * s, (H / 2) * dpr - cam.y * s); c.lineCap = "round"; }
  const engasta = (c, img, n, r) => c.drawImage(img, n.x - r, n.y - r, r * 2, r * 2);

  let previo = 0;
  function pinta(t) {
    pedido = 0;
    // El latido de lo que toca no necesita más de 30 dibujos por segundo
    if (!sucio && !prende && EJES.every((e) => cam[e] === meta[e]) && window.Aeon && !Aeon.toca(t, previo)) return repinta();
    // La cámara tarda lo mismo a 30 que a 240 Hz
    const tardo = t - previo, avance = 1 - 0.84 ** ((tardo > 300 ? 17 : tardo) / 16.7);
    previo = t;
    let mueve = false;
    for (const e of EJES) {
      const d = meta[e] - cam[e], poco = e === "z" ? cam.z * 0.002 : 0.4 / cam.z;
      if (Math.abs(d) > poco) { cam[e] += d * avance; mueve = true; } else cam[e] = meta[e];
    }
    if (mueve) sucio = true;
    const fino = (w) => Math.max(w, 0.9 / cam.z), mx = W / 2 / cam.z + 120, my = H / 2 / cam.z + 120, seVe = (n) => Math.abs(n.x - cam.x) < mx && Math.abs(n.y - cam.y) < my, deCerca = cam.z > 0.052 && apagado.complete && apagado.naturalWidth;
    if (sucio) {
      sucio = false;
      prepara(f);
      if (deCerca) { f.strokeStyle = "rgba(4,7,7,.9)"; f.lineWidth = 30; f.stroke(lineas); }
      f.strokeStyle = "rgba(132,116,82,.5)"; f.lineWidth = fino(10); f.stroke(lineas);
      if (deCerca) { for (const n of nodos) if (seVe(n) && n.tipo !== INICIO) engasta(f, apagado, n, RADIO[n.tipo] * 1.25); } else { f.fillStyle = "#3a4744"; f.fill(puntos); }
    }
    pintaLoTuyo(t, fino, seVe, deCerca);
    // El latido se para cuando la ventana pierde el foco: con el juego delante, la página no gasta nada
    if (mueve || prende || (!quieto.matches && document.hasFocus() && estado.ruta.length > estado.tiene.size)) repinta();
  }

  function pintaLoTuyo(t, fino, seVe, deCerca) {
    prepara(v);
    const { orden, ruta, tiene, hoy, quita, inicios } = estado, n0 = tiene.size, pulso = quieto.matches ? 0.6 : 0.5 + Math.sin(t / 420) * 0.5;
    // Al encender, la chispa recorre las pasivas en el orden en que se pusieron
    let hasta = Infinity;
    if (prende) { hasta = ((t - (prende.ini ??= t)) / prende.dura) * n0; if (hasta >= n0) { prende = null; hasta = Infinity; } }
    const hecho = new Path2D(), futuro = new Path2D(), fuera = new Path2D(), puesto = (id) => (inicios.includes(id) ? -1 : orden.get(id));
    for (const id of [...ruta, ...quita]) for (const o of vecinos.get(id) || []) {
      const a = puesto(id), b = puesto(o), vaFuera = quita.has(id) || quita.has(o);
      if (vaFuera) { if ((quita.has(id) || tiene.has(id)) && (quita.has(o) || tiene.has(o) || inicios.includes(o))) traza(fuera, por.get(id), por.get(o)); continue; }
      if (b === undefined || b >= a) continue;
      if (a >= n0) { traza(futuro, por.get(o), por.get(id)); continue; }
      const parte = Math.min(1, hasta - a);
      if (parte > 0) traza(hecho, por.get(o), por.get(id), parte);
    }
    v.setLineDash([46, 40]); v.strokeStyle = HUESO; v.globalAlpha = 0.5; v.lineWidth = fino(11); v.stroke(futuro);
    v.strokeStyle = CENIZA; v.globalAlpha = 0.55; v.stroke(fuera); v.setLineDash([]);
    v.strokeStyle = BRASA; v.globalAlpha = 0.16; v.lineWidth = Math.max(120, 9 / cam.z); v.stroke(hecho);
    v.globalAlpha = 0.24; v.lineWidth = Math.max(64, 5 / cam.z); v.stroke(hecho);
    v.globalAlpha = 1; v.strokeStyle = ORO; v.lineWidth = fino(20); v.stroke(hecho);
    if (camino.length) { const p = new Path2D(); camino.slice(1).forEach((id, i) => traza(p, por.get(camino[i]), por.get(id))); v.strokeStyle = ALMA; v.globalAlpha = 0.8; v.lineWidth = fino(18); v.stroke(p); v.globalAlpha = 1; }

    const disco = (n, r, relleno, borde, ancho) => { v.beginPath(); v.arc(n.x, n.y, r, 0, TAU); if (relleno) { v.fillStyle = relleno; v.fill(); } if (borde) { v.strokeStyle = borde; v.lineWidth = ancho; v.stroke(); } };
    const luz = (n, r, tono, fuerza) => { const g = v.createRadialGradient(n.x, n.y, 0, n.x, n.y, r); g.addColorStop(0, tono); g.addColorStop(1, "transparent"); v.globalAlpha = fuerza; v.fillStyle = g; v.fillRect(n.x - r, n.y - r, r * 2, r * 2); v.globalAlpha = 1; };
    for (const n of inicios.map((id) => por.get(id))) { luz(n, 420, BRASA, 0.35); disco(n, RADIO[INICIO], NOCHE, ORO, fino(14)); }
    ruta.forEach((id, k) => {
      const n = por.get(id), r = Math.max(RADIO[n.tipo] * 1.3, (n.tipo === 1 || n.tipo === 2 ? 5 : 2.8) / cam.z);
      if (!seVe(n) || quita.has(id)) return;
      if (k < n0) {
        if (k > hasta) return;
        if (prende && k > hasta - 3) luz(n, r * 6, BRASA, 0.9);
        deCerca && encendido.complete ? engasta(v, encendido, n, r) : disco(n, r * 0.82, ORO, "#fff3d8", fino(7));
      } else if (k < n0 + hoy) {
        // Lo que toca ahora late con la luz de la invocadora. Es lo único del árbol que la lleva
        luz(n, Math.max(r * 4.5, 26 / cam.z), ALMA, 0.4 + pulso * 0.4);
        disco(n, r * 0.95, NOCHE, ALMA, fino(16));
        disco(n, r * (1.35 + pulso * 0.5), null, ALMA, fino(6));
        disco(n, r * 0.42, ALMA);
      } else disco(n, r * 0.86, NOCHE, HUESO, fino(k < n0 + hoy + 8 ? 9 : 6));
    });
    for (const id of quita) { const n = por.get(id), r = Math.max(RADIO[n.tipo] * 1.2, 4 / cam.z), a = r * 0.55; disco(n, r, NOCHE, CENIZA, fino(9)); v.strokeStyle = HUESO; v.lineWidth = fino(13); v.beginPath(); v.moveTo(n.x - a, n.y - a); v.lineTo(n.x + a, n.y + a); v.moveTo(n.x + a, n.y - a); v.lineTo(n.x - a, n.y + a); v.stroke(); }
    for (const id of senaladas) { const n = por.get(id); if (n) disco(n, Math.max(RADIO[n.tipo] * 1.75, 7 / cam.z), null, HUESO, fino(9)); }
    if (!prende) rotula(ruta, n0, hoy, seVe);
  }

  // Nombres de las pasivas que dan nombre a un tramo. Si dos se pisan, sale la que toca antes
  function rotula(ruta, n0, hoy, seVe) {
    if (cam.z < 0.035) return;
    const puestos = [], alto = 17 / cam.z;
    v.textAlign = "center"; v.lineJoin = "round"; v.font = `600 ${15 / cam.z}px Grenze, Georgia, serif`; v.lineWidth = 5 / cam.z; v.strokeStyle = NOCHE;
    const l = ruta.map((id, k) => [id, k]).filter(([id, k]) => estado.nombre(id, true) || (k >= n0 && k < n0 + hoy && hoy < 6));
    for (const [id, k] of [...l.filter(([, k]) => k >= n0), ...l.filter(([, k]) => k < n0)]) {
      const n = por.get(id);
      if (!seVe(n)) continue;
      const texto = estado.nombre(id), ancho = v.measureText(texto).width / 2, y = n.y + Math.max(RADIO[n.tipo] * 1.5, 6 / cam.z) + 15 / cam.z;
      if (puestos.some((p) => Math.abs(p.x - n.x) < p.ancho + ancho && Math.abs(p.y - y) < alto)) continue;
      puestos.push({ x: n.x, y, ancho: ancho + 6 / cam.z });
      v.fillStyle = k < n0 ? ORO : k < n0 + hoy ? ALMA : HUESO;
      v.strokeText(texto, n.x, y); v.fillText(texto, n.x, y);
    }
  }

  /* ---------- Ratón, dedo y teclado ---------- */
  const punteros = new Map();
  let movido = 0, mirada = null;
  const donde = (e) => { const r = vivo.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  function esconde() { globo.hidden = true; mirada = null; camino = []; vivo.style.cursor = ""; }
  function ensena(id, px, py, fijo) {
    if (id === mirada && !fijo) { if (!globo.hidden) coloca(px, py); return; }
    esconde();
    const dice = id !== null && sobre(id, fijo);
    if (!dice) { repinta(); return; }
    mirada = id; camino = dice.camino || [];
    globo.replaceChildren(...dice.contenido);
    globo.classList.toggle("fijo", !!fijo);
    globo.hidden = false;
    vivo.style.cursor = "pointer";
    coloca(px, py);
    repinta();
  }
  function coloca(px, py) { const w = globo.offsetWidth, h = globo.offsetHeight; globo.style.left = Math.max(8, Math.min(W - w - 8, px + 18)) + "px"; globo.style.top = Math.max(8, py + 22 + h > H ? py - h - 16 : py + 22) + "px"; }

  vivo.addEventListener("pointerdown", (e) => { vivo.setPointerCapture(e.pointerId); punteros.set(e.pointerId, donde(e)); if (punteros.size === 1) movido = 0; });
  vivo.addEventListener("pointermove", (e) => {
    const p = donde(e), a = punteros.get(e.pointerId);
    if (!a) { if (e.pointerType === "mouse") ensena(encima(...p), ...p); return; }
    movido += Math.hypot(p[0] - a[0], p[1] - a[1]);
    if (punteros.size === 2) {
      const otro = [...punteros].find(([k]) => k !== e.pointerId)[1], antes = Math.hypot(a[0] - otro[0], a[1] - otro[1]), ahora = Math.hypot(p[0] - otro[0], p[1] - otro[1]);
      if (antes) { acerca(ahora / antes, (p[0] + otro[0]) / 2, (p[1] + otro[1]) / 2); cam = { ...meta }; }
    } else { meta.x = cam.x -= (p[0] - a[0]) / cam.z; meta.y = cam.y -= (p[1] - a[1]) / cam.z; meta.z = cam.z; movida = true; }
    punteros.set(e.pointerId, p);
    if (movido > 6) esconde();
    repinta(true);
  });
  vivo.addEventListener("pointerup", (e) => {
    const p = donde(e), solo = punteros.size === 1;
    punteros.delete(e.pointerId);
    if (!solo || movido > 6) return;
    const id = encima(...p);
    // Con el dedo no hay forma de señalar sin pulsar: el primer toque enseña la ficha, con su botón dentro
    if (e.pointerType !== "mouse") ensena(id, ...p, true); else if (id !== null) { alTocar(id); esconde(); }
  });
  vivo.addEventListener("pointercancel", (e) => punteros.delete(e.pointerId));
  vivo.addEventListener("pointerleave", () => { if (!globo.classList.contains("fijo")) { esconde(); repinta(); } });
  vivo.addEventListener("wheel", (e) => { e.preventDefault(); acerca(Math.exp(-e.deltaY * 0.0016), ...donde(e)); }, { passive: false });
  vivo.addEventListener("keydown", (e) => {
    const paso = 90 / cam.z, va = { ArrowLeft: [-paso, 0], ArrowRight: [paso, 0], ArrowUp: [0, -paso], ArrowDown: [0, paso] }[e.key];
    if (va) { meta.x += va[0]; meta.y += va[1]; } else if (e.key === "+") acerca(1.4); else if (e.key === "-") acerca(1 / 1.4); else return;
    e.preventDefault();
    if (quieto.matches) cam = { ...meta };
    repinta(true);
  });
  caja.querySelectorAll("[data-zoom]").forEach((b) => b.addEventListener("click", () => { const z = +b.dataset.zoom; z ? acerca(z > 0 ? 1.6 : 1 / 1.6) : ver(); }));

  new ResizeObserver(mide).observe(caja);
  new IntersectionObserver((avisos) => { visible = avisos.at(-1).isIntersecting; if (visible) repinta(true); }).observe(caja);
  addEventListener("focus", () => repinta());
  document.fonts?.ready.then(() => repinta());
  mide();

  return {
    ver, vecinos,
    poner({ inicios, tiene, ruta, hoy = 0, quita = [], nombre }) { estado = { inicios, tiene: new Set(tiene), ruta, orden: new Map(ruta.map((id, k) => [id, k])), hoy, quita: new Set(quita), nombre }; esconde(); repinta(); },
    encender() { if (!quieto.matches && estado.tiene.size) { prende = { dura: Math.min(2600, 500 + estado.tiene.size * 42) }; repinta(); } },
    senalar(ids = []) { senaladas = new Set(ids); repinta(); },
    esconde,
  };
}
