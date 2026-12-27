/* Dibuja el árbol de pasivas a partir de window.ARBOL. La ruta de cada ejército la dibuja guias/web/arbol.js.

   Arbol.mapa(lienzo)        -> el árbol entero, con cámara. Arden las pasivas de esbirros y de compañeros
   Arbol.sello(ascendencia)  -> SVG con la forma de una ascendencia */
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

  function sello({ puntos, aristas }) {
    const xs = puntos.map((p) => p[1]), ys = puntos.map((p) => p[2]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const lado = Math.max(x1 - x0, y1 - y0) * 1.12 || 1, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    const k = 200 / lado, X = (x) => ((x - mx) * k + 100).toFixed(1), Y = (y) => ((y - my) * k + 100).toFixed(1);
    const d = aristas.map(([, , ax, ay, bx, by, cx, cy]) => {
      if (cx === undefined) return `M${X(ax)} ${Y(ay)}L${X(bx)} ${Y(by)}`;
      const r = (Math.hypot(ax - cx, ay - cy) * k).toFixed(1);
      const giro = (ax - cx) * (by - cy) - (ay - cy) * (bx - cx) > 0 ? 1 : 0;
      return `M${X(ax)} ${Y(ay)}A${r} ${r} 0 0 ${giro} ${X(bx)} ${Y(by)}`;
    }).join("");
    const nodos = puntos.map(([, x, y, t]) => t >= 2
      ? `<path d="M${X(x)} ${(+Y(y) - 7).toFixed(1)}l7 7-7 7-7-7z"/>`
      : `<circle cx="${X(x)}" cy="${Y(y)}" r="2.9"/>`).join("");
    return `<svg viewBox="0 0 200 200" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><g fill="currentColor">${nodos}</g></svg>`;
  }

  const COLORES = ["#ffae5c", "#a9cf5a"], ENTERO = { x: 0, y: 0, z: 1.02 };
  function mapa(lienzo) {
    const c = lienzo.getContext("2d"), quieto = matchMedia("(prefers-reduced-motion: reduce)");
    let W = 0, H = 0, dpr = 1, cam = { ...ENTERO }, meta = { ...ENTERO }, pedido = 0, visible = true, luzClase = null;
    const base2D = new Path2D(), nodosN = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
    for (const a of ARBOL.aristas) trazar(base2D, a);
    for (const [, x, y, t] of ARBOL.puntos) { nodosN[t].moveTo(x + TAM[t], y); nodosN[t].arc(x, y, TAM[t], 0, TAU); }
    const brillo = COLORES.map((k) => {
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
        c.globalAlpha = 0.75 * pulso;
        c.drawImage(brillo[f - 1], x - r, y - r, r * 2, r * 2);
        c.globalAlpha = 1;
        if (cerca) { engaste(1, x, y, TAM[tam] * 1.35); continue; }
        c.fillStyle = COLORES[f - 1];
        c.beginPath(); c.arc(x, y, Math.max(TAM[tam] * 0.6, px * dpr * 1.3), 0, TAU); c.fill();
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";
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
    new IntersectionObserver((avisos) => { visible = avisos.at(-1).isIntersecting; if (visible) pedir(); }).observe(lienzo);
    medir();

    return {
      // Acerca la cámara a un punto e ilumina su zona. Sin argumentos, vuelve al árbol entero.
      ir(vista = ENTERO, luz = null) { meta = { ...vista }; luzClase = luz; pedir(); },
    };
  }

  window.Arbol = { sello, mapa, porId };
})();
