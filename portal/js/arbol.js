/* Dibuja el árbol de pasivas a partir de window.ARBOL.

   Arbol.mapa(lienzo, opciones)   -> mapa interactivo con cámara
   Arbol.sello(puntos, opciones)  -> SVG con la forma de una ruta o una ascendencia */
(() => {
  const RADIO = 13300, TAU = Math.PI * 2;
  const porId = new Map(ARBOL.puntos.map((p) => [p[0], p]));
  const TAM = [34, 48, 62, 96];
  const engastes = ["nodo_off", "nodo_on"].map((n) => Object.assign(new Image(), { src: `img/ui/${n}.webp` }));

  function trazar(c, a) {
    const [, , x1, y1, x2, y2, cx, cy] = a;
    if (cx === undefined) { c.moveTo(x1, y1); c.lineTo(x2, y2); return; }
    const a1 = Math.atan2(y1 - cy, x1 - cx), a2 = Math.atan2(y2 - cy, x2 - cx);
    let d = a2 - a1;
    while (d > Math.PI) d -= TAU;
    while (d < -Math.PI) d += TAU;
    c.moveTo(x1, y1);
    c.arc(cx, cy, Math.hypot(x1 - cx, y1 - cy), a1, a2, d < 0);
  }

  function sello(ids, { arbol = null, trazo = "currentColor", grosor = 5, margen = 0.12, nodo = 1, etiqueta = "" } = {}) {
    const puntos = arbol ? arbol.puntos : ids.map((i) => porId.get(i)).filter(Boolean);
    const dentro = new Set(puntos.map((p) => p[0]));
    const aristas = (arbol ? arbol.aristas : ARBOL.aristas).filter((a) => dentro.has(a[0]) && dentro.has(a[1]));
    const xs = puntos.map((p) => p[1]), ys = puntos.map((p) => p[2]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const lado = Math.max(x1 - x0, y1 - y0) * (1 + margen * 2) || 1, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    const k = 200 / lado, X = (x) => ((x - mx) * k + 100).toFixed(1), Y = (y) => ((y - my) * k + 100).toFixed(1);
    const d = aristas.map(([, , ax, ay, bx, by, cx, cy]) => {
      if (cx === undefined) return `M${X(ax)} ${Y(ay)}L${X(bx)} ${Y(by)}`;
      const r = (Math.hypot(ax - cx, ay - cy) * k).toFixed(1);
      const giro = (ax - cx) * (by - cy) - (ay - cy) * (bx - cx) > 0 ? 1 : 0;
      return `M${X(ax)} ${Y(ay)}A${r} ${r} 0 0 ${giro} ${X(bx)} ${Y(by)}`;
    }).join("");
    const nodos = puntos.map(([, x, y, t]) => t >= 2
      ? `<path d="M${X(x)} ${(+Y(y) - 7 * nodo).toFixed(1)}l${7 * nodo} ${7 * nodo}-${7 * nodo} ${7 * nodo}-${7 * nodo}-${7 * nodo}z"/>`
      : `<circle cx="${X(x)}" cy="${Y(y)}" r="${2.9 * nodo}"/>`).join("");
    return `<svg class="sello" viewBox="0 0 200 200" ${etiqueta ? `role="img" aria-label="${etiqueta}"` : 'aria-hidden="true"'}><path d="${d}" fill="none" stroke="${trazo}" stroke-width="${grosor / 2}" stroke-linecap="round"/><g fill="${trazo}">${nodos}</g></svg>`;
  }

  function mapa(lienzo, { ruta = [], colores = ["#ffae5c", "#a9cf5a"], alPulsar = null, vista = { x: 0, y: 0, z: 1 } } = {}) {
    const c = lienzo.getContext("2d"), quieto = matchMedia("(prefers-reduced-motion: reduce)");
    let W = 0, H = 0, dpr = 1, cam = { ...vista }, meta = { ...vista }, pedido = 0, base = null, visible = true;
    let hasta = ruta.length, tramo = [0, ruta.length], sel = -1, encima = null, luzClase = null, nivel = 0;
    const base2D = new Path2D(), nodosN = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
    for (const a of ARBOL.aristas) trazar(base2D, a);
    for (const [, x, y, t] of ARBOL.puntos) { nodosN[t].moveTo(x + TAM[t], y); nodosN[t].arc(x, y, TAM[t], 0, TAU); }
    const orden = new Map(ruta.map((id, i) => [id, i]));
    const pasos = ARBOL.aristas.filter((a) => orden.has(a[0]) && orden.has(a[1])).map((a) => ({ a, i: Math.max(orden.get(a[0]), orden.get(a[1])) }));
    const brillo = colores.map((k) => {
      const l = Object.assign(document.createElement("canvas"), { width: 64, height: 64 }), g = l.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      r.addColorStop(0, k); r.addColorStop(0.3, k + "88"); r.addColorStop(1, k + "00");
      g.fillStyle = r; g.fillRect(0, 0, 64, 64);
      return l;
    });

    const escala = () => (Math.min(W, H) / 2 / RADIO) * cam.z;
    function pintar(t) {
      pedido = 0;
      const k = quieto.matches ? 1 : 0.09;
      let mueve = false;
      for (const e of ["x", "y", "z"]) {
        const d = meta[e] - cam[e];
        if (Math.abs(d) > (e === "z" ? 0.002 : 4)) { cam[e] += d * k; mueve = true; } else cam[e] = meta[e];
      }
      if (nivel !== hasta) { const d = hasta - nivel; nivel = quieto.matches || Math.abs(d) < 0.05 ? hasta : nivel + d * 0.14; mueve = true; }
      const s = escala(), px = 1 / s;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, W, H);
      c.translate(W / 2, H / 2);
      c.scale(s, s);
      c.translate(-cam.x, -cam.y);
      if (luzClase) {
        const g = c.createRadialGradient(luzClase.x, luzClase.y, 0, luzClase.x, luzClase.y, luzClase.r);
        g.addColorStop(0, luzClase.color + "4d"); g.addColorStop(1, luzClase.color + "00");
        c.fillStyle = g; c.fillRect(-RADIO * 2, -RADIO * 2, RADIO * 4, RADIO * 4);
      }
      const engaste = (cual, x, y, r) => c.drawImage(engastes[cual], x - r, y - r, r * 2, r * 2);
      const cerca = s > 0.02 * dpr && engastes.every((i) => i.complete && i.naturalWidth);
      if (cerca) { c.strokeStyle = "rgba(4,7,7,.9)"; c.lineWidth = 34; c.stroke(base2D); }
      c.strokeStyle = cerca ? "rgba(132,116,82,.62)" : "rgba(168,160,128,.5)";
      c.lineWidth = Math.max(cerca ? 13 : 9, px * dpr * 0.7);
      c.stroke(base2D);
      c.fillStyle = "#26312f"; c.strokeStyle = "rgba(160,184,172,.55)"; c.lineWidth = Math.max(7, px * dpr * 0.5);
      if (cerca) {
        // De cerca, cada pasiva es un engaste de hierro. Solo se pintan los que caben en pantalla.
        const mx = W / 2 / s + 200, my = H / 2 / s + 200;
        for (const [, x, y, tam] of ARBOL.puntos) if (Math.abs(x - cam.x) < mx && Math.abs(y - cam.y) < my) engaste(0, x, y, TAM[tam] * 1.28);
      } else for (const n of nodosN) c.fill(n);
      // Pasivas que hablan de esbirros o compañeros: son las que arden
      c.globalCompositeOperation = "lighter";
      const pulso = 0.8 + Math.sin(t / 900) * 0.2;
      for (const [id, x, y, tam, f] of ARBOL.puntos) if (f) {
        const r = Math.max(TAM[tam] * 4.2, px * dpr * (tam > 1 ? 9 : 5.5));
        c.globalAlpha = (orden.size ? 0.3 : 0.75) * pulso;
        c.drawImage(brillo[f - 1], x - r, y - r, r * 2, r * 2);
        if (cerca && !orden.size) { c.globalAlpha = 1; engaste(1, x, y, TAM[tam] * 1.35); continue; }
        c.globalAlpha = orden.size ? 0.6 : 1;
        c.fillStyle = colores[f - 1];
        c.beginPath(); c.arc(x, y, Math.max(TAM[tam] * 0.6, px * dpr * 1.3), 0, TAU); c.fill();
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";
      if (orden.size) {
        c.lineCap = "round";
        for (const pasada of [0, 1]) for (const { a, i } of pasos) {
          const viva = i <= nivel, foco = i >= tramo[0] && i <= tramo[1];
          c.beginPath(); trazar(c, a);
          if (!viva) { if (pasada) { c.setLineDash([26, 40]); c.strokeStyle = "rgba(232,223,200,.5)"; c.lineWidth = 12; c.stroke(); c.setLineDash([]); } continue; }
          c.strokeStyle = pasada ? (foco ? "#ffd9a0" : "#d8a468") : foco ? "rgba(255,122,42,.42)" : "rgba(196,92,36,.26)";
          c.lineWidth = pasada ? 22 : 74;
          c.stroke();
        }
        c.textAlign = "center"; c.textBaseline = "middle";
        ruta.forEach((id, i) => {
          const p = porId.get(id);
          if (!p) return;
          const viva = i <= nivel, foco = i >= tramo[0] && i <= tramo[1], r = TAM[p[3]] * 1.25;
          if (viva) { const h = r * (foco ? 3.4 : 2.4); c.globalCompositeOperation = "lighter"; c.globalAlpha = foco ? 0.8 : 0.45; c.drawImage(brillo[0], p[1] - h, p[2] - h, h * 2, h * 2); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; }
          if (cerca) engaste(viva ? 1 : 0, p[1], p[2], r * (p[3] >= 2 ? 1.35 : 1.7));
          else { c.beginPath(); c.arc(p[1], p[2], r, 0, TAU); c.fillStyle = viva ? "#ffb066" : "#3a4643"; c.fill(); }
          if (i && s > 0.045 * dpr) {
            c.font = `600 ${r * 1.25}px Grenze, serif`;
            c.lineWidth = r * 0.34; c.lineJoin = "round"; c.strokeStyle = "rgba(8,4,2,.92)";
            c.strokeText(i, p[1], p[2] + r * 0.06);
            c.fillStyle = i === sel ? "#b9fff0" : viva ? "#fff0cf" : "#b9b6a6";
            c.fillText(i, p[1], p[2] + r * 0.06);
          }
        });
        const p = porId.get(ruta[sel]);
        if (p) { c.beginPath(); c.arc(p[1], p[2], 135 + Math.sin(t / 260) * 9, 0, TAU); c.strokeStyle = "#7fe8d0"; c.lineWidth = 12; c.stroke(); }
      }
      if (visible && (mueve || !quieto.matches)) pedir();
    }
    const pedir = () => { if (!pedido) pedido = requestAnimationFrame(pintar); };
    function medir() {
      const r = lienzo.getBoundingClientRect();
      if (!r.width) return;
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = lienzo.width = Math.round(r.width * dpr);
      H = lienzo.height = Math.round(r.height * dpr);
      pedir();
    }
    new ResizeObserver(medir).observe(lienzo);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) pedir(); }).observe(lienzo);

    const aMundo = (ev) => {
      const r = lienzo.getBoundingClientRect(), s = escala() / dpr;
      return [(ev.clientX - r.left - r.width / 2) / s + cam.x, (ev.clientY - r.top - r.height / 2) / s + cam.y, 1 / s];
    };
    const cercano = (ev, lista, px = 18) => {
      const [x, y, u] = aMundo(ev);
      let mejor = null, d0 = Math.max(110, px * u);
      for (const p of lista) { const d = Math.hypot(p[1] - x, p[2] - y); if (d < d0) { d0 = d; mejor = p; } }
      return mejor;
    };
    if (alPulsar) lienzo.addEventListener("click", (ev) => { const p = cercano(ev, ruta.length ? ruta.map((i) => porId.get(i)).filter(Boolean) : ARBOL.puntos.filter((q) => q[4])); if (p) alPulsar(p, orden.get(p[0])); });
    medir();

    return {
      cercano, encuadrarPuntos(ids, margen = 1.35, minimo = 1500) {
        const ps = ids.map((i) => porId.get(i)).filter(Boolean), xs = ps.map((p) => p[1]), ys = ps.map((p) => p[2]);
        const an = Math.max(minimo, Math.max(...xs) - Math.min(...xs)), al = Math.max(minimo, Math.max(...ys) - Math.min(...ys));
        const r = lienzo.getBoundingClientRect(), lado = Math.min(r.width, r.height);
        const z = Math.min(r.width / (an * margen), r.height / (al * margen)) * ((RADIO * 2) / lado);
        meta = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2, z };
        pedir();
      },
      ir(v) { meta = { ...meta, ...v }; pedir(); },
      ruta(n, tr, s = -1) { hasta = n; tramo = tr; sel = s; pedir(); },
      iluminar(l) { luzClase = l; pedir(); },
    };
  }

  window.Arbol = { sello, mapa, porId, RADIO };
})();
