// Un mapa inventado para fotografiar la brújula, como lo enseña el juego con TAB: solo lo que el personaje ha visto.
// Son pasillos y salas en un plano, mirados en diagonal. Lo usa brujula.py, dentro de la página de PathFinder.
window.mapaInventado = (escala, grueso) => {
  const ancho = 1440 * escala, alto = 900 * escala, yo = [ancho / 2, alto / 2], kx = 34.4 * escala, ky = 24 * escala;
  // De un punto a otro, con su media anchura. El personaje está en 0, 0
  const suelos = [
    [-5.4, 3.6, -4.4, 3.9, 1.15], [-4.4, 3.7, 0, 3.7, .5], [-2.3, 3.7, -2.3, 6, .5], [-2.3, 6.4, -1.7, 6.7, .95],
    [0, 3.7, 0, 0, .5], [0, 1.9, 2.7, 1.9, .5], [3.5, 1.7, 3.8, 2.3, 1.05],
    // Lo que falta por explorar
    [0, 0, 0, -3.1, .5], [0, -3.1, 4.9, -3.1, .55], [4.9, -3.3, 5.6, -2.9, 1.35],
  ];
  const andado = [[-5.2, 3.7], [-2.3, 3.7], [-2.3, 6.4], [-2.3, 3.7], [0, 3.7], [0, 1.9], [3.5, 1.9], [0, 1.9], [0, 0]];
  const pantalla = ([u, v]) => [yo[0] + (u - v) * kx, yo[1] + (u + v) * ky];
  const dentro = (u, v, [a, b, c, d, r]) => {
    const p = c - a, q = d - b, t = Math.max(0, Math.min(1, ((u - a) * p + (v - b) * q) / (p * p + q * q)));
    // La orilla, irregular y siempre la misma
    return Math.hypot(u - a - t * p, v - b - t * q) - r < .06 * Math.sin(3.1 * u + 1.7 * v) + .05 * Math.sin(5.3 * v - 2.2 * u + 1) + .03 * Math.sin(11 * u + 9 * v);
  };
  const suelo = new Uint8Array(ancho * alto), visto = new Uint8Array(ancho * alto), lineas = new Uint16Array(ancho * alto);
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
    const p = (x - yo[0]) / kx, q = (y - yo[1]) / ky, u = (p + q) / 2, v = (q - p) / 2;
    if (Math.abs(u) < 9 && Math.abs(v) < 9 && suelos.some((s) => dentro(u, v, s))) suelo[y * ancho + x] = 1;
  }
  const vista = 112 * escala;
  for (let i = 1; i < andado.length; i++) {
    const [[a, b], [c, d]] = [pantalla(andado[i - 1]), pantalla(andado[i])], pasos = Math.ceil(Math.hypot(c - a, d - b) / (8 * escala));
    for (let k = 0; k <= pasos; k++) {
      const px = Math.round(a + (c - a) * k / pasos), py = Math.round(b + (d - b) * k / pasos);
      for (let y = Math.max(0, py - vista); y < Math.min(alto, py + vista); y++) for (let x = Math.max(0, px - vista); x < Math.min(ancho, px + vista); x++)
        if ((x - px) ** 2 + (y - py) ** 2 < vista * vista) visto[y * ancho + x] = 1;
    }
  }
  // Lo que AEON saca de una lectura: 1, pared; 2, el borde azul de lo que falta por ver
  for (let y = grueso; y < alto - grueso; y++) for (let x = grueso; x < ancho - grueso; x++) {
    const i = y * ancho + x, cerca = (si) => { for (let d = 1; d <= grueso; d++) if (si(i - d) || si(i + d) || si(i - d * ancho) || si(i + d * ancho)) return true; };
    if (visto[i]) lineas[i] = suelo[i] ? cerca((j) => suelo[j] && !visto[j]) && 2 : cerca((j) => suelo[j]) && 1;
  }
  return { ancho, alto, yo, suelo, visto, lineas };
};
// La lectura entera, comprimida como la manda la aplicación, con la cruz naranja del personaje
window.lectura = () => {
  const { ancho, alto, yo: [x, y], lineas } = mapaInventado(1, 3), palabras = [ancho, alto];
  const pon = (u, v, que) => { lineas[v * ancho + u] |= que; };
  pon(x, y, 4); pon(x - 2, y - 2, 8); pon(x + 3, y - 2, 16);
  for (let d = -2; d <= 2; d++) pon(x + d, y - 1, 32);
  for (let i = 0; i < lineas.length;) { const a = i; while (i < lineas.length && lineas[a] === lineas[i] && i - a < 65535) i++; palabras.push(i - a, lineas[a]); }
  return new Uint16Array(palabras).buffer;
};
// El mismo mapa, dibujado con el fondo transparente
window.dibujo = () => {
  const { ancho, alto, yo: [x, y], suelo, visto, lineas } = mapaInventado(2, 5), lienzo = () => Object.assign(document.createElement('canvas'), { width: ancho, height: alto });
  const capa = (color) => {
    const c = lienzo(), t = c.getContext('2d'), d = t.createImageData(ancho, alto);
    for (let i = 0; i < lineas.length; i++) { const p = color(i); if (p) d.data.set(p, 4 * i); }
    t.putImageData(d, 0, 0);
    return c;
  };
  const muros = capa((i) => lineas[i] === 1 && [222, 232, 243, 255]), borde = capa((i) => lineas[i] === 2 && [86, 170, 255, 255]);
  const c = lienzo(), t = c.getContext('2d'), pinta = (que, brillo, veces = 1) => { t.filter = brillo ? `blur(${brillo}px)` : 'none'; while (veces--) t.drawImage(que, 0, 0); };
  pinta(capa((i) => suelo[i] && visto[i] && [104, 146, 184, 58]));
  pinta(muros, 7); pinta(borde, 7, 4); pinta(muros); pinta(borde, 1, 3);
  t.filter = 'none'; t.lineCap = 'round';
  for (const [grosor, color] of [[13, '#1a0f04'], [7, '#ffab3d']]) {
    Object.assign(t, { lineWidth: grosor, strokeStyle: color });
    t.beginPath(); t.moveTo(x - 15, y); t.lineTo(x + 15, y); t.moveTo(x, y - 15); t.lineTo(x, y + 15); t.stroke();
  }
  return c.toDataURL('image/png').split(',')[1];
};
