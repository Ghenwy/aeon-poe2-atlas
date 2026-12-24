/* Figuras de la legión. Arte propio dibujado por código: ninguna textura es del juego.
   Cada función pinta en un espacio donde los pies están en (0,0) y la altura es 1. */
(() => {
  const TAU = Math.PI * 2;

  // Azar repetible: la misma semilla da siempre el mismo esqueleto.
  function azar(semilla) {
    let s = semilla >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const punta = (x, y, ang, largo) => [x + Math.cos(ang) * largo, y + Math.sin(ang) * largo];

  function hueso(c, x1, y1, x2, y2, g) {
    const a = Math.atan2(y2 - y1, x2 - x1), l = Math.hypot(x2 - x1, y2 - y1);
    c.save();
    c.translate(x1, y1);
    c.rotate(a);
    c.beginPath();
    c.moveTo(0, -g * 0.95);
    c.quadraticCurveTo(l * 0.18, -g * 0.55, l * 0.5, -g * 0.42);
    c.quadraticCurveTo(l * 0.82, -g * 0.55, l, -g * 0.9);
    c.arc(l, 0, g * 0.9, -Math.PI / 2, Math.PI / 2);
    c.quadraticCurveTo(l * 0.82, g * 0.55, l * 0.5, g * 0.42);
    c.quadraticCurveTo(l * 0.18, g * 0.55, 0, g * 0.95);
    c.arc(0, 0, g * 0.95, Math.PI / 2, -Math.PI / 2);
    c.fill();
    c.stroke();
    c.restore();
  }

  function craneo(c, x, y, r, giro = 0, boca = 0.2) {
    c.save();
    c.translate(x, y);
    c.rotate(giro);
    c.scale(r, r);
    c.lineWidth /= r;
    // Mandíbula
    c.beginPath();
    c.moveTo(-0.62, 0.5 + boca * 0.3);
    c.quadraticCurveTo(-0.56, 1.25 + boca, -0.3, 1.42 + boca);
    c.lineTo(0.3, 1.42 + boca);
    c.quadraticCurveTo(0.56, 1.25 + boca, 0.62, 0.5 + boca * 0.3);
    c.closePath();
    c.fill();
    c.stroke();
    const hueco = c.shadowColor;
    c.save();
    c.fillStyle = "#070908";
    c.beginPath();
    c.ellipse(0, 0.98 + boca * 0.4, 0.4, 0.1 + boca * 0.55, 0, 0, TAU);
    c.fill();
    c.restore();
    // Bóveda y pómulos
    c.beginPath();
    c.moveTo(-0.42, 0.92);
    c.lineTo(-0.5, 0.62);
    c.quadraticCurveTo(-0.86, 0.56, -0.86, 0.2);
    c.bezierCurveTo(-1.12, -0.5, -0.72, -1.16, 0, -1.16);
    c.bezierCurveTo(0.72, -1.16, 1.12, -0.5, 0.86, 0.2);
    c.quadraticCurveTo(0.86, 0.56, 0.5, 0.62);
    c.lineTo(0.42, 0.92);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = "#070908";
    // Cuencas, nariz y dientes
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(s * 0.14, 0.12);
      c.quadraticCurveTo(s * 0.2, -0.24, s * 0.52, -0.2);
      c.quadraticCurveTo(s * 0.78, -0.08, s * 0.68, 0.22);
      c.quadraticCurveTo(s * 0.4, 0.44, s * 0.14, 0.12);
      c.fill();
    }
    c.beginPath();
    c.moveTo(0, 0.24);
    c.lineTo(0.15, 0.55);
    c.lineTo(0, 0.48);
    c.lineTo(-0.15, 0.55);
    c.fill();
    c.lineWidth *= 0.8;
    c.beginPath();
    for (let i = -2; i <= 2; i++) {
      c.moveTo(i * 0.15, 0.7);
      c.lineTo(i * 0.145, 0.93);
    }
    c.stroke();
    c.restore();
    return hueco;
  }

  function jirones(c, x1, x2, y, largo, r, n = 7) {
    c.beginPath();
    c.moveTo(x1, y);
    c.lineTo(x2, y);
    for (let i = n; i >= 0; i--) {
      const x = x1 + ((x2 - x1) * i) / n;
      c.lineTo(x + (r() - 0.5) * 0.02, y + largo * (0.55 + r() * 0.5));
      if (i) c.lineTo(x - (x2 - x1) / n / 2, y + largo * (0.35 + r() * 0.25));
    }
    c.closePath();
    c.fill();
  }

  /* Esqueleto de frente. tipo: "piromano" | "guerrero" | "tirador" */
  function esqueleto(c, tipo, semilla) {
    const r = azar(semilla), v = (a, b) => a + r() * (b - a);
    const claro = `hsl(${v(38, 46)} ${v(16, 26)}% ${v(56, 66)}%)`;
    const tela = `hsl(${v(10, 30)} ${v(14, 30)}% ${v(11, 17)}%)`;
    const lado = r() < 0.5 ? -1 : 1;
    const cadera = { x: v(-0.02, 0.02), y: -0.5 };
    const pecho = { x: cadera.x + v(-0.03, 0.03), y: -0.79 };
    const cabeza = { x: pecho.x + v(-0.03, 0.03), y: -0.93 };
    c.lineJoin = c.lineCap = "round";
    c.strokeStyle = "#0b0c0a";
    c.lineWidth = 0.009;

    // Capa trasera
    c.fillStyle = tela;
    if (r() < 0.65) {
      c.save();
      c.translate(pecho.x, pecho.y - 0.02);
      jirones(c, -0.15, 0.15, 0, v(0.4, 0.62), r, 8);
      c.restore();
    }

    c.fillStyle = claro;
    // Piernas
    for (const s of [-1, 1]) {
      const abre = v(0.03, 0.09);
      const cx = cadera.x + s * 0.062, rx = cx + s * abre, ry = -0.255 + v(-0.02, 0.01);
      const px = rx + s * v(-0.02, 0.03);
      hueso(c, cx, cadera.y + 0.02, rx, ry, 0.021);
      hueso(c, rx + 0.012, ry + 0.02, px + 0.01, -0.025, 0.01);
      hueso(c, rx, ry + 0.012, px, -0.02, 0.017);
      c.beginPath();
      c.moveTo(px - 0.025, 0);
      c.quadraticCurveTo(px + s * 0.01, -0.05, px + s * 0.07, 0);
      c.closePath();
      c.fill();
      c.stroke();
    }
    // Pelvis
    c.beginPath();
    c.moveTo(cadera.x - 0.1, cadera.y - 0.045);
    c.quadraticCurveTo(cadera.x - 0.06, cadera.y - 0.02, cadera.x, cadera.y - 0.02);
    c.quadraticCurveTo(cadera.x + 0.06, cadera.y - 0.02, cadera.x + 0.1, cadera.y - 0.045);
    c.quadraticCurveTo(cadera.x + 0.1, cadera.y + 0.045, cadera.x + 0.03, cadera.y + 0.05);
    c.lineTo(cadera.x - 0.03, cadera.y + 0.05);
    c.quadraticCurveTo(cadera.x - 0.1, cadera.y + 0.045, cadera.x - 0.1, cadera.y - 0.045);
    c.fill();
    c.stroke();
    // Columna
    for (let i = 0; i < 8; i++) {
      const t = i / 7, x = cadera.x + (pecho.x - cadera.x) * t, y = cadera.y - 0.04 + (pecho.y - cadera.y - 0.02) * t;
      c.beginPath();
      c.ellipse(x, y, 0.021, 0.016, 0, 0, TAU);
      c.fill();
      c.stroke();
    }
    // Costillas
    const lw = c.lineWidth;
    for (let i = 0; i < 6; i++) {
      const y = pecho.y + 0.005 + i * 0.031, a = 0.1 + Math.sin((i + 1.3) * 0.5) * 0.026;
      for (const s of [-1, 1]) {
        if (r() < 0.06) continue;
        c.beginPath();
        c.moveTo(pecho.x + s * 0.012, y - 0.012);
        c.bezierCurveTo(pecho.x + s * a * 1.1, y - 0.035, pecho.x + s * a * 1.35, y + 0.035, pecho.x + s * 0.03, y + 0.036);
        c.strokeStyle = "#0b0c0a";
        c.lineWidth = 0.026;
        c.stroke();
        c.strokeStyle = claro;
        c.lineWidth = 0.013;
        c.stroke();
      }
    }
    c.strokeStyle = "#0b0c0a";
    c.lineWidth = lw;
    hueso(c, pecho.x, pecho.y - 0.012, pecho.x, pecho.y + 0.12, 0.013);
    // Clavículas y cuello
    hueso(c, pecho.x, pecho.y - 0.03, cabeza.x, cabeza.y + 0.05, 0.014);
    for (const s of [-1, 1]) hueso(c, pecho.x, pecho.y - 0.015, pecho.x + s * 0.135, pecho.y - 0.022, 0.012);

    // Taparrabos
    c.fillStyle = tela;
    jirones(c, cadera.x - 0.1, cadera.x + 0.1, cadera.y - 0.03, v(0.16, 0.26), r, 6);
    c.fillStyle = claro;

    // Brazos
    const mano = {};
    for (const s of [-1, 1]) {
      const alzado = s === lado;
      const hx = pecho.x + s * 0.14, hy = pecho.y - 0.012;
      let a1, a2;
      if (tipo === "piromano" && alzado) [a1, a2] = [v(-0.5, -0.1), v(-1.5, -1.15)];
      else if (tipo === "tirador" && alzado) [a1, a2] = [v(0.0, 0.2), v(-0.3, 0.0)];
      else if (tipo === "guerrero" && alzado) [a1, a2] = [v(0.6, 0.9), v(-0.9, -0.5)];
      else [a1, a2] = [v(1.15, 1.35), v(1.0, 1.75)];
      const ang = (a) => (s > 0 ? a : Math.PI - a);
      const [cx, cy] = punta(hx, hy, ang(a1), 0.165);
      const [mx, my] = punta(cx, cy, ang(a2), 0.155);
      hueso(c, hx, hy, cx, cy, 0.018);
      hueso(c, cx, cy + 0.008, mx, my + 0.008, 0.009);
      hueso(c, cx, cy, mx, my, 0.014);
      c.lineWidth = 0.02;
      for (let d = -1.5; d <= 1.5; d++) {
        const [fx, fy] = punta(mx, my, ang(a2) + d * 0.3, 0.05);
        c.strokeStyle = "#0b0c0a"; c.lineWidth = 0.016;
        c.beginPath(); c.moveTo(mx, my); c.lineTo(fx, fy); c.stroke();
        c.strokeStyle = claro; c.lineWidth = 0.008;
        c.beginPath(); c.moveTo(mx, my); c.lineTo(fx, fy); c.stroke();
      }
      c.strokeStyle = "#0b0c0a";
      c.lineWidth = lw;
      if (alzado) [mano.x, mano.y] = punta(mx, my, ang(a2), 0.045);
      else if (tipo === "guerrero") {
        c.fillStyle = "#3a2f25";
        c.beginPath();
        c.arc(mx, my - 0.02, 0.13, 0, TAU);
        c.fill(); c.stroke();
        c.fillStyle = "#5d5342";
        c.beginPath(); c.arc(mx, my - 0.02, 0.035, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = claro;
      }
    }

    // Hombrera o cuerda
    if (r() < 0.55) {
      c.fillStyle = tela;
      const s = -lado;
      c.beginPath();
      c.moveTo(pecho.x + s * 0.03, pecho.y - 0.05);
      c.quadraticCurveTo(pecho.x + s * 0.17, pecho.y - 0.08, pecho.x + s * 0.2, pecho.y + 0.05);
      c.lineTo(pecho.x + s * 0.13, pecho.y + 0.02);
      c.lineTo(pecho.x + s * 0.09, pecho.y + 0.07);
      c.closePath();
      c.fill(); c.stroke();
      c.fillStyle = claro;
    }

    // Capucha detrás del cráneo
    const capucha = tipo !== "guerrero" && r() < 0.45;
    if (capucha) {
      c.fillStyle = tela;
      c.beginPath();
      c.moveTo(cabeza.x - 0.11, cabeza.y + 0.13);
      c.bezierCurveTo(cabeza.x - 0.12, cabeza.y - 0.07, cabeza.x - 0.03, cabeza.y - 0.12, cabeza.x + 0.01, cabeza.y - 0.115);
      c.bezierCurveTo(cabeza.x + 0.09, cabeza.y - 0.09, cabeza.x + 0.11, cabeza.y, cabeza.x + 0.11, cabeza.y + 0.13);
      c.closePath();
      c.fill();
      c.fillStyle = claro;
    }
    const giro = v(-0.16, 0.16);
    craneo(c, cabeza.x, cabeza.y, 0.05, giro, v(0, 0.18));
    if (!capucha && r() < (tipo === "guerrero" ? 0.8 : 0.22)) {
      c.save();
      c.translate(cabeza.x, cabeza.y);
      c.rotate(giro);
      c.fillStyle = "#4b4436";
      c.beginPath();
      c.moveTo(-0.063, -0.008);
      c.bezierCurveTo(-0.07, -0.085, -0.02, -0.075, 0, -0.105);
      c.bezierCurveTo(0.02, -0.075, 0.07, -0.085, 0.063, -0.008);
      c.quadraticCurveTo(0, -0.034, -0.063, -0.008);
      c.fill(); c.stroke();
      c.restore();
    }

    // Armas
    if (tipo === "piromano") {
      c.fillStyle = "#4a3324";
      c.beginPath();
      c.moveTo(mano.x - 0.03, mano.y - 0.058);
      c.quadraticCurveTo(mano.x - 0.065, mano.y - 0.01, mano.x - 0.02, mano.y + 0.012);
      c.lineTo(mano.x + 0.02, mano.y + 0.012);
      c.quadraticCurveTo(mano.x + 0.065, mano.y - 0.01, mano.x + 0.03, mano.y - 0.058);
      c.closePath();
      c.fill(); c.stroke();
    } else if (tipo === "guerrero") {
      c.save();
      c.translate(mano.x, mano.y);
      c.rotate(lado * v(0.1, 0.5));
      c.fillStyle = "#7b7a70";
      c.beginPath();
      c.moveTo(-0.018, 0); c.lineTo(-0.022, -0.32); c.lineTo(0, -0.38); c.lineTo(0.018, -0.3); c.lineTo(0.016, -0.17); c.lineTo(0.008, -0.16); c.lineTo(0.018, 0);
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#4a3324";
      c.fillRect(-0.055, -0.005, 0.11, 0.018);
      c.fillRect(-0.01, 0, 0.02, 0.07);
      c.restore();
    } else {
      c.save();
      c.translate(mano.x, mano.y);
      c.scale(lado, 1);
      c.strokeStyle = "#5a4632"; c.lineWidth = 0.02;
      c.beginPath(); c.moveTo(-0.07, -0.27); c.quadraticCurveTo(0.09, -0.12, 0, 0); c.quadraticCurveTo(0.09, 0.12, -0.07, 0.27); c.stroke();
      c.strokeStyle = "#a89f8a"; c.lineWidth = 0.004;
      c.beginPath(); c.moveTo(-0.07, -0.27); c.lineTo(-0.07, 0.27); c.stroke();
      c.restore();
    }
    const ojo = 0.021;
    return {
      ojos: [-1, 1].map((s) => {
        const [x, y] = [s * ojo, 0.001];
        return [cabeza.x + x * Math.cos(giro) - y * Math.sin(giro), cabeza.y + x * Math.sin(giro) + y * Math.cos(giro)];
      }),
      fuego: tipo === "piromano" ? [mano.x, mano.y - 0.06] : null,
    };
  }

  /* Constructo de hueso: un amasijo bajo de costillas afiladas que camina sobre ellas. */
  function constructo(c, semilla) {
    const r = azar(semilla), v = (a, b) => a + r() * (b - a);
    const claro = `hsl(${v(36, 44)} ${v(18, 26)}% ${v(52, 62)}%)`;
    c.lineJoin = c.lineCap = "round";
    c.strokeStyle = "#0b0c0a";
    c.lineWidth = 0.014;
    // Púa curva: gruesa en la base, afilada en la punta
    const pua = (x0, y0, cx, cy, x1, y1, g) => {
      const a = Math.atan2(cy - y0, cx - x0) + Math.PI / 2, b = Math.atan2(y1 - cy, x1 - cx) + Math.PI / 2;
      const [dx, dy, ex, ey] = [Math.cos(a) * g, Math.sin(a) * g, Math.cos((a + b) / 2) * g * 0.8, Math.sin((a + b) / 2) * g * 0.8];
      c.beginPath();
      c.moveTo(x0 + dx, y0 + dy);
      c.quadraticCurveTo(cx + ex, cy + ey, x1, y1);
      c.quadraticCurveTo(cx - ex, cy - ey, x0 - dx, y0 - dy);
      c.closePath();
      c.fill();
      c.stroke();
    };
    c.fillStyle = "#4d4636";
    for (let i = 0; i < 5; i++) {
      const s = i % 2 ? 1 : -1, x = s * v(0.12, 0.42);
      pua(x * 0.5, -0.4, x * 1.2, -v(0.8, 1), x * 1.5 + s * v(0, 0.2), -v(0.85, 1.08), 0.045);
    }
    c.fillStyle = claro;
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      const codo = s * (0.34 + i * 0.2 + v(-0.05, 0.05)), alto = -(0.78 - i * 0.12 + v(-0.06, 0.06));
      hueso(c, s * 0.1, -0.4 + i * 0.03, codo, alto, 0.034);
      pua(codo, alto, codo + s * v(0.08, 0.16), -0.3, codo + s * v(-0.02, 0.1), 0, 0.036);
    }
    for (let i = 0; i < 4; i++) {
      const s = i % 2 ? 1 : -1, y = -0.3 + i * 0.03;
      pua(s * 0.05, y, s * 0.26, y + 0.04, s * 0.12, y + 0.18, 0.026);
    }
    const giro = v(-0.35, 0.35);
    craneo(c, 0, -0.46, 0.155, giro, v(0.1, 0.4));
    return { ojos: [-1, 1].map((s) => [s * 0.065 * Math.cos(giro), -0.46 + s * 0.065 * Math.sin(giro)]), fuego: null };
  }

  /* Sabueso infernal de perfil. Mira a la derecha; la escena lo voltea. */
  function sabueso(c, semilla) {
    const r = azar(semilla);
    c.lineJoin = c.lineCap = "round";
    const piel = "#1a1210";
    const pata = (p) => {
      c.beginPath();
      p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.fill();
    };
    c.fillStyle = "#0e0a09";
    pata([[-0.44, -0.62], [-0.56, -0.32], [-0.47, -0.2], [-0.5, 0], [-0.36, 0], [-0.38, -0.2], [-0.3, -0.36], [-0.22, -0.55]]);
    pata([[0.18, -0.55], [0.2, -0.28], [0.17, 0], [0.3, 0], [0.29, -0.28], [0.36, -0.55]]);
    c.fillStyle = piel;
    // Cuerpo, cuello y cabeza
    c.beginPath();
    c.moveTo(-0.62, -0.66);
    c.bezierCurveTo(-0.52, -0.86, -0.28, -0.8, -0.1, -0.82);
    c.bezierCurveTo(0.1, -0.86, 0.2, -0.98, 0.36, -0.98);
    c.lineTo(0.42, -1.14); c.lineTo(0.5, -1.0);
    c.bezierCurveTo(0.58, -0.98, 0.64, -0.92, 0.86, -0.84);
    c.lineTo(0.87, -0.76); c.lineTo(0.62, -0.75);
    c.lineTo(0.8, -0.62); c.lineTo(0.76, -0.57);
    c.bezierCurveTo(0.62, -0.6, 0.52, -0.6, 0.46, -0.52);
    c.bezierCurveTo(0.42, -0.36, 0.3, -0.3, 0.14, -0.36);
    c.bezierCurveTo(-0.06, -0.4, -0.2, -0.5, -0.34, -0.46);
    c.bezierCurveTo(-0.54, -0.42, -0.66, -0.52, -0.62, -0.66);
    c.fill();
    pata([[-0.62, -0.68], [-0.7, -0.38], [-0.62, -0.22], [-0.68, 0], [-0.52, 0], [-0.52, -0.22], [-0.42, -0.4], [-0.34, -0.6]]);
    pata([[0.24, -0.6], [0.34, -0.3], [0.33, 0], [0.47, 0], [0.44, -0.3], [0.48, -0.58]]);
    // Cola y púas del lomo
    c.strokeStyle = piel;
    c.lineWidth = 0.05;
    c.beginPath(); c.moveTo(-0.6, -0.7); c.bezierCurveTo(-0.78, -0.76, -0.86, -0.92, -0.98, -0.88); c.stroke();
    for (let i = 0; i < 9; i++) {
      const x = -0.48 + i * 0.1, y = -0.79 - (i > 5 ? (i - 5) * 0.05 : 0);
      c.beginPath(); c.moveTo(x - 0.04, y + 0.04); c.lineTo(x - 0.07, y - 0.1 - r() * 0.07); c.lineTo(x + 0.04, y + 0.03); c.fill();
    }
    // Grietas de brasa
    const brasa = c.createLinearGradient(0, -1, 0, 0);
    brasa.addColorStop(0, "#ffd08a"); brasa.addColorStop(0.5, "#ff6a24"); brasa.addColorStop(1, "#9c1f0c");
    c.save();
    c.globalCompositeOperation = "source-atop";
    c.strokeStyle = brasa;
    const grieta = (x, y, a, n) => {
      c.beginPath(); c.moveTo(x, y);
      for (let i = 0; i < n; i++) { a += (r() - 0.5) * 1.5; x += Math.cos(a) * 0.055; y += Math.sin(a) * 0.055; c.lineTo(x, y); }
      c.stroke();
    };
    c.lineWidth = 0.014;
    for (let i = 0; i < 9; i++) grieta(-0.5 + i * 0.1, -0.68 + (r() - 0.5) * 0.12, 1.2 + r(), 4);
    grieta(0.4, -0.5, 1.6, 6); grieta(-0.58, -0.5, 1.7, 6); grieta(0.42, -0.86, 0.4, 3);
    c.restore();
    c.fillStyle = "#ff7a2a";
    c.beginPath(); c.moveTo(0.62, -0.75); c.lineTo(0.84, -0.76); c.lineTo(0.78, -0.62); c.closePath(); c.fill();
    c.fillStyle = "#efe2c6";
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0.67 + i * 0.05, -0.765); c.lineTo(0.685 + i * 0.05, -0.7); c.lineTo(0.7 + i * 0.05, -0.765); c.fill(); }
    return { ojos: [[0.55, -0.88]], fuego: [0.76, -0.7] };
  }

  /* La invocadora: silueta con capucha, cetro alzado y manto. */
  function invocadora(c) {
    c.lineJoin = c.lineCap = "round";
    const manto = c.createLinearGradient(0, -1.05, 0, 0);
    manto.addColorStop(0, "#2b2233"); manto.addColorStop(0.5, "#17131d"); manto.addColorStop(1, "#08080b");
    // Manto exterior, abierto y rasgado
    c.fillStyle = "#0c0b11";
    c.beginPath();
    c.moveTo(-0.13, -0.84);
    c.bezierCurveTo(-0.24, -0.74, -0.24, -0.5, -0.31, -0.28);
    const bajos = [[-0.42, -0.05], [-0.36, -0.07], [-0.35, 0.01], [-0.27, -0.05], [-0.22, 0.02], [-0.1, -0.02], [0, 0.02], [0.1, -0.02], [0.2, 0.02], [0.25, -0.05], [0.33, 0.01], [0.36, -0.08], [0.44, -0.04]];
    bajos.forEach(([x, y]) => c.lineTo(x, y));
    c.bezierCurveTo(0.3, -0.3, 0.24, -0.5, 0.2, -0.66);
    c.lineTo(0.13, -0.84);
    c.closePath();
    c.fill();
    // Vestido
    c.fillStyle = manto;
    c.beginPath();
    c.moveTo(-0.1, -0.83);
    c.bezierCurveTo(-0.13, -0.7, -0.075, -0.62, -0.075, -0.55);
    c.bezierCurveTo(-0.1, -0.4, -0.17, -0.2, -0.2, 0);
    c.lineTo(0.2, 0);
    c.bezierCurveTo(0.17, -0.2, 0.1, -0.4, 0.075, -0.55);
    c.bezierCurveTo(0.075, -0.62, 0.13, -0.7, 0.1, -0.83);
    c.closePath();
    c.fill();
    c.strokeStyle = "#3d3147"; c.lineWidth = 0.006;
    for (const x of [-0.12, -0.05, 0.03, 0.11]) { c.beginPath(); c.moveTo(x * 0.45, -0.52); c.quadraticCurveTo(x * 0.8, -0.25, x * 1.4, -0.01); c.stroke(); }
    // Corsé, cinturón y calavera
    c.strokeStyle = "#8d7448"; c.lineWidth = 0.012;
    c.beginPath(); c.moveTo(-0.08, -0.56); c.quadraticCurveTo(0, -0.53, 0.08, -0.56); c.stroke();
    c.lineWidth = 0.005;
    c.beginPath(); c.moveTo(-0.07, -0.76); c.lineTo(0, -0.58); c.lineTo(0.07, -0.76); c.moveTo(-0.075, -0.7); c.lineTo(0, -0.58); c.lineTo(0.075, -0.7); c.stroke();
    c.fillStyle = "#b9ac8d"; c.strokeStyle = "#0b0c0a"; c.lineWidth = 0.004;
    craneo(c, 0, -0.545, 0.024, 0, 0);
    // Brazo bajo
    c.fillStyle = "#1b1622";
    c.beginPath(); c.moveTo(-0.11, -0.82); c.quadraticCurveTo(-0.21, -0.72, -0.25, -0.55); c.lineTo(-0.3, -0.42); c.lineTo(-0.23, -0.47); c.lineTo(-0.2, -0.4); c.lineTo(-0.17, -0.52); c.quadraticCurveTo(-0.13, -0.66, -0.07, -0.74); c.fill();
    c.strokeStyle = "#c4b796"; c.lineWidth = 0.009;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-0.245, -0.49); c.lineTo(-0.285 + i * 0.022, -0.425 + Math.abs(i - 1.5) * 0.006); c.stroke(); }
    // Brazo alzado y manga
    c.fillStyle = "#1b1622";
    c.beginPath(); c.moveTo(0.08, -0.83); c.quadraticCurveTo(0.2, -0.86, 0.25, -0.98); c.lineTo(0.3, -0.96); c.quadraticCurveTo(0.33, -0.8, 0.26, -0.62); c.lineTo(0.23, -0.7); c.lineTo(0.19, -0.62); c.quadraticCurveTo(0.17, -0.74, 0.08, -0.73); c.fill();
    c.strokeStyle = "#c4b796"; c.lineWidth = 0.02;
    c.beginPath(); c.moveTo(0.272, -0.965); c.lineTo(0.285, -1.02); c.stroke();
    // Cetro
    c.strokeStyle = "#5e4a2d"; c.lineWidth = 0.02;
    c.beginPath(); c.moveTo(0.262, -0.72); c.lineTo(0.3, -1.2); c.stroke();
    c.strokeStyle = "#a98a55"; c.lineWidth = 0.007;
    c.beginPath(); c.moveTo(0.258, -0.72); c.lineTo(0.296, -1.2); c.stroke();
    c.strokeStyle = "#a98a55"; c.lineWidth = 0.013;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0.3, -1.18); c.bezierCurveTo(0.3 + s * 0.09, -1.19, 0.3 + s * 0.1, -1.32, 0.3 + s * 0.035, -1.38); c.stroke(); }
    c.fillStyle = "#cbbf9f"; c.strokeStyle = "#0b0c0a"; c.lineWidth = 0.005;
    craneo(c, 0.302, -1.265, 0.037, 0.06, 0.2);
    // Hombreras de hueso
    c.fillStyle = "#a79a7c";
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      c.beginPath(); c.moveTo(s * (0.06 + i * 0.03), -0.84); c.quadraticCurveTo(s * (0.13 + i * 0.03), -0.9 - i * 0.004, s * (0.15 + i * 0.045), -0.97 + i * 0.045); c.quadraticCurveTo(s * (0.15 + i * 0.03), -0.86, s * (0.09 + i * 0.03), -0.81); c.fill(); c.stroke();
    }
    // Capucha: borde claro, interior negro
    c.fillStyle = "#241c2c";
    c.beginPath();
    c.moveTo(-0.1, -0.79);
    c.bezierCurveTo(-0.13, -0.93, -0.09, -1.05, 0.005, -1.1);
    c.bezierCurveTo(0.09, -1.05, 0.13, -0.93, 0.1, -0.79);
    c.quadraticCurveTo(0, -0.74, -0.1, -0.79);
    c.fill();
    c.fillStyle = "#050507";
    c.beginPath();
    c.moveTo(-0.05, -0.83);
    c.bezierCurveTo(-0.08, -0.93, -0.055, -1.0, 0.003, -1.035);
    c.bezierCurveTo(0.055, -1.0, 0.08, -0.93, 0.05, -0.83);
    c.quadraticCurveTo(0, -0.8, -0.05, -0.83);
    c.fill();
    // Mandíbula apenas visible bajo la sombra de la capucha
    c.fillStyle = "#2c2327";
    c.beginPath(); c.moveTo(-0.034, -0.895); c.quadraticCurveTo(-0.03, -0.85, 0, -0.833); c.quadraticCurveTo(0.03, -0.85, 0.034, -0.895); c.quadraticCurveTo(0, -0.878, -0.034, -0.895); c.fill();
    c.strokeStyle = "#6b2c36"; c.lineWidth = 0.0045; c.beginPath(); c.moveTo(-0.011, -0.859); c.quadraticCurveTo(0, -0.856, 0.011, -0.859); c.stroke();
    return { ojos: [[-0.021, -0.925], [0.021, -0.925]], fuego: [0.302, -1.27] };
  }

  window.Figuras = { esqueleto, constructo, sabueso, invocadora, craneo, azar };
})();
