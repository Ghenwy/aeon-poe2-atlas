// Visor del árbol de pasivas. Lee window.ARBOL (árbol base) y window.BUILDS (ruta de cada build).
(() => {
  const A = window.ARBOL, B = window.BUILDS || {}; if (!A) return;
  const RADIO = [27, 46, 64, 44, 27, 90], ORO = '#e2bf84', ALMA = '#7fe8d0', VETA = '#2b3835', PUNTO = '#3f524d', HUESO = '#ece3cc';
  const ETIQUETAS = [
    ['Daño de esbirros', s => s.D, '%'], ['Daño de compañeros', s => s.Kd, '%'], ['Daño con órdenes', s => s.Dc, '%'], ['Daño con dos ofrendas', s => s.Do, '%'], ['Daño como caos o frío', s => (s.Kx || 0), '%'],
    ['Velocidad', s => (s.S || 0) + (s.Sa || 0) - (s.Sam || 0), '%'], ['Eficiencia de reserva', s => (s.E || 0) - (s.Em || 0), '%'], ['Eficiencia de compañeros', s => s.Ke, '%'], ['Espíritu', s => s.Sp, '%'],
    ['Enfriamientos', s => s.Cd, '%'], ['Límite de temporales', s => s.Tl, ''], ['Área', s => (s.A || 0) + (s.Ka || 0), '%'], ['Vida de esbirros', s => s.L, '%'], ['Vida de compañeros', s => s.Kl, '%'],
    ['Resistencias de esbirros', s => (s.Re || 0) + (s.Kr || 0), '%'], ['Reducción física de esbirros', s => s.Df, '%'], ['Resurrección', s => s.R, '%'], ['Huecos de joya', s => s.J, ''],
    ['Tu escudo de energía', s => s.He, '%'], ['Tu evasión', s => s.Hv, '%'], ['Tu armadura', s => s.Ha, '%'], ['Tus defensas con compañero', s => s.Hk, '%']
  ];
  const traza = (p, a, b) => { // recta, o arco si comparten órbita
    const m = A.n[a], n = A.n[b], g = A.g[m[5]];
    p.moveTo(m[0], m[1]);
    if (g && m[5] === n[5] && m[6] === n[6] && m[6] > 0) { const r = Math.hypot(m[0] - g[0], m[1] - g[1]), i = Math.atan2(m[1] - g[1], m[0] - g[0]), f = Math.atan2(n[1] - g[1], n[0] - g[0]); let d = f - i; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; p.arc(g[0], g[1], r, i, f, d < 0); } else p.lineTo(n[0], n[1]);
  };
  const vecinos = {}; for (let i = 0; i < A.e.length; i += 2) { (vecinos[A.e[i]] = vecinos[A.e[i]] || []).push(A.e[i + 1]); (vecinos[A.e[i + 1]] = vecinos[A.e[i + 1]] || []).push(A.e[i]); }
  const bases = {}; const base = oculto => { const k = oculto ? 1 : 0; if (bases[k]) return bases[k]; const lin = new Path2D(), nod = new Path2D(), ocu = new Path2D(); for (let i = 0; i < A.e.length; i += 2) { const a = A.n[A.e[i]], b = A.n[A.e[i + 1]], h = a[7] || b[7]; if (h && !oculto) continue; traza(h ? ocu : lin, A.e[i], A.e[i + 1]); } for (const id in A.n) { const n = A.n[id]; if (n[7] && !oculto) continue; const r = RADIO[n[2]]; nod.moveTo(n[0] + r, n[1]); nod.arc(n[0], n[1], r, 0, 7); } return bases[k] = { lin, nod, ocu }; };

  class Visor {
    constructor(el) {
      this.el = el; this.d = B[el.dataset.visor]; this.c = el.querySelector('canvas'); this.x = this.c.getContext('2d'); this.globo = el.querySelector('.globo'); this.rango = el.querySelector('input[type=range]'); this.paso = +this.rango.value;
      this.orden = new Map(this.d.ruta.map((id, i) => [id, i + 1])); this.inicio = new Set(this.d.inicio); this.punteros = new Map(); this.eventos(); this.mide(); this.encaja(); this.pon(this.paso);
      new ResizeObserver(() => { if (this.mide()) { this.encaja(); this.dibuja(); } }).observe(this.c.parentElement);
    }
    nombre(id) { const n = A.n[id], c = this.d.nombres[id]; return c ? [c[0], c[1]] : [n[3], n[4]]; }
    mide() { const r = this.c.parentElement.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); if (!r.width) return false; this.an = r.width; this.al = r.height; this.k = k; this.c.width = Math.round(r.width * k); this.c.height = Math.round(r.height * k); return true; }
    encaja() { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const id of [...this.d.ruta, ...this.inicio]) { const n = A.n[id]; a = Math.min(a, n[0]); b = Math.max(b, n[0]); c = Math.min(c, n[1]); d = Math.max(d, n[1]); } const m = 420; this.z = Math.min(this.an / (b - a + 2 * m), this.al / (d - c + 2 * m)); this.px = this.an / 2 - (a + b) / 2 * this.z; this.py = this.al / 2 - (c + d) / 2 * this.z; }
    acerca(f, x = this.an / 2, y = this.al / 2) { const z = Math.max(.018, Math.min(.42, this.z * f)), q = z / this.z; this.px = x - (x - this.px) * q; this.py = y - (y - this.py) * q; this.z = z; this.dibuja(); }
    pon(p) {
      this.paso = Math.max(0, Math.min(this.d.ruta.length, p)); this.rango.value = this.paso; this.rango.style.setProperty('--p', this.paso / this.d.ruta.length * 100 + '%'); this.el.querySelector('output').textContent = this.paso;
      const s = {}; for (let i = 0; i < this.paso; i++) for (const k in this.d.vec[i]) s[k] = (s[k] || 0) + this.d.vec[i][k];
      const ahora = this.el.querySelector('.ahora'), tr = this.d.tramos.find(t => this.paso >= t.de && this.paso <= t.a);
      if (!this.paso) ahora.innerHTML = '<b>Inicio.</b> Avanza con la flecha derecha o mueve el control.'; else { const id = this.d.ruta[this.paso - 1], [n, t] = this.nombre(id); ahora.textContent = ''; const b = document.createElement('b'); b.textContent = n; ahora.append(b, ' ', A.n[id][2] === 4 ? 'Elige ' + this.d.elegir[id] + '.' : t.replace(/\n/g, '. ') + '.'); if (tr) { const e = document.createElement('span'); e.className = 'menor'; e.textContent = 'Camino de ' + tr.n + ', puntos ' + tr.de + ' a ' + tr.a + '.'; ahora.append(document.createElement('br'), e); } }
      const ul = this.el.querySelector('.sumas'); ul.textContent = ''; for (const [n, f, u] of ETIQUETAS) { const v = Math.round((f(s) || 0) * 10) / 10; if (!v) continue; const li = document.createElement('li'); li.innerHTML = '<b></b><span></span>'; li.firstChild.textContent = (v > 0 ? '+' : '−') + Math.abs(v).toLocaleString('es-ES') + (u ? '\u00a0' + u : ''); li.lastChild.textContent = n; ul.append(li); } if (s.G) { const li = document.createElement('li'); li.innerHTML = '<b>Gigantes</b><span>20\u00a0% más de daño y vida</span>'; ul.append(li); }
      this.el.closest('.bloque').querySelectorAll('.tramos li').forEach((li, i) => li.classList.toggle('activo', this.d.tramos[i] === tr)); this.dibuja();
    }
    dibuja() { if (this.pend) return; this.pend = requestAnimationFrame(() => { this.pend = 0; this.pinta(); }); }
    pinta() {
      const x = this.x, b = base(this.d.oculto), z = this.z; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, this.c.width, this.c.height); x.setTransform(this.k * z, 0, 0, this.k * z, this.k * this.px, this.k * this.py); x.lineCap = 'round';
      const g = w => Math.max(w, 1.1 / z); x.strokeStyle = VETA; x.lineWidth = g(9); x.stroke(b.lin); if (this.d.oculto) { x.setLineDash([26, 26]); x.strokeStyle = '#4d6a4f'; x.stroke(b.ocu); x.setLineDash([]); } x.fillStyle = PUNTO; x.fill(b.nod);
      const hecho = new Path2D(), falta = new Path2D(), dentro = id => this.inicio.has(id) ? 0 : this.orden.get(id);
      const visto = new Set(); for (const id of this.d.ruta) for (const v of vecinos[id] || []) { const a = dentro(id), c = dentro(v); if (c === undefined) continue; const q = id < v ? id + '-' + v : v + '-' + id; if (visto.has(q)) continue; visto.add(q); traza(Math.max(a, c) <= this.paso ? hecho : falta, id, v); }
      x.strokeStyle = '#6d6147'; x.lineWidth = g(16); x.stroke(falta); x.strokeStyle = 'rgba(255,122,42,.3)'; x.lineWidth = Math.max(90, 7 / z); x.stroke(hecho); x.strokeStyle = ORO; x.lineWidth = g(26); x.stroke(hecho);
      for (const id of [...this.inicio, ...this.d.ruta]) { const n = A.n[id], o = dentro(id), r = RADIO[n[2]] * (n[2] ? 1.25 : 1.15), t = o <= this.paso; x.beginPath(); x.arc(n[0], n[1], Math.max(r, 2.6 / z), 0, 7); x.fillStyle = t ? (o === this.paso && o ? ALMA : ORO) : '#1a2321'; x.fill(); x.lineWidth = g(t ? 8 : 10); x.strokeStyle = t ? '#fff3d8' : '#93825c'; x.stroke(); }
      // Nombres de las notables a 14 px en pantalla. Si dos se pisan, solo se escribe la que se compra antes
      if (z > .04) { const puestos = [], al = 15 / z; x.textAlign = 'center'; x.fillStyle = HUESO; x.font = `600 ${14 / z}px Grenze,Georgia,serif`; x.lineWidth = 4 / z; x.strokeStyle = '#080c0c'; for (const id of this.d.ruta) { const n = A.n[id]; if (n[2] !== 1 && n[2] !== 2) continue; const sx = n[0] * z + this.px; if (sx < 0 || sx > this.an) continue; const t = this.nombre(id)[0], y = n[1] + 58 + 14 / z, w = x.measureText(t).width / 2 + 4 / z, cx = Math.max(w - this.px / z, Math.min((this.an - this.px) / z - w, n[0])); if (puestos.some(p => Math.abs(p[0] - cx) < p[2] + w && Math.abs(p[1] - y) < al)) continue; puestos.push([cx, y, w]); x.strokeText(t, cx, y); x.fillText(t, cx, y); } }
    }
    halla(cx, cy) { const X = (cx - this.px) / this.z, Y = (cy - this.py) / this.z, tol = Math.max(0, 9 / this.z); let m = null, md = 1e9; for (const id in A.n) { const n = A.n[id]; if (n[7] && !this.d.oculto) continue; const d = Math.hypot(n[0] - X, n[1] - Y) - (this.orden.has(+id) ? 30 : 0); if (d < md && d < RADIO[n[2]] + tol) { md = d; m = +id; } } return m; }
    enseña(id, cx, cy) { const G = this.globo; if (!id) { G.hidden = true; this.c.style.cursor = 'grab'; return; } const [n, t] = this.nombre(id), o = this.orden.get(id); G.textContent = ''; const b = document.createElement('b'); b.textContent = n || 'Inicio'; G.append(b); if (o) { const s = document.createElement('span'); s.className = 'menor'; s.textContent = 'Punto ' + o; G.append(s); } if (t) { const p = document.createElement('p'); p.textContent = t; G.append(p); } G.hidden = false; const w = G.offsetWidth, h = G.offsetHeight; G.style.left = Math.max(6, Math.min(this.an - w - 6, cx + 16)) + 'px'; G.style.top = Math.max(6, cy + 18 + h > this.al ? cy - h - 12 : cy + 18) + 'px'; this.c.style.cursor = o ? 'pointer' : 'grab'; }
    eventos() {
      const c = this.c, pos = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      this.rango.addEventListener('input', () => this.pon(+this.rango.value)); this.el.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => this.pon(this.paso + +b.dataset.p)));
      this.el.querySelectorAll('[data-z]').forEach(b => b.addEventListener('click', () => { const v = +b.dataset.z; if (!v) { this.encaja(); this.dibuja(); } else this.acerca(v > 0 ? 1.45 : 1 / 1.45); }));
      this.el.closest('.bloque').querySelectorAll('[data-ir]').forEach(b => b.addEventListener('click', () => { this.pon(+b.dataset.ir); this.el.scrollIntoView({ block: 'nearest' }); }));
      c.addEventListener('keydown', e => { const m = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (m) { e.preventDefault(); this.pon(this.paso + m); } });
      c.addEventListener('wheel', e => { e.preventDefault(); this.acerca(e.deltaY < 0 ? 1.18 : 1 / 1.18, ...pos(e)); }, { passive: false });
      c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); this.punteros.set(e.pointerId, pos(e)); this.movido = 0; });
      c.addEventListener('pointermove', e => { const p = pos(e), a = this.punteros.get(e.pointerId); if (!a) { if (e.pointerType === 'mouse') this.enseña(this.halla(...p), ...p); return; } if (this.punteros.size === 2) { const o = [...this.punteros.entries()].find(([k]) => k !== e.pointerId)[1], d0 = Math.hypot(a[0] - o[0], a[1] - o[1]), d1 = Math.hypot(p[0] - o[0], p[1] - o[1]); if (d0) this.acerca(d1 / d0, (p[0] + o[0]) / 2, (p[1] + o[1]) / 2); } else { this.px += p[0] - a[0]; this.py += p[1] - a[1]; this.dibuja(); } this.movido += Math.hypot(p[0] - a[0], p[1] - a[1]); this.punteros.set(e.pointerId, p); this.globo.hidden = true; });
      const fin = e => { const p = pos(e); if (this.punteros.delete(e.pointerId) && this.movido < 6) { const id = this.halla(...p); if (id && this.orden.has(id)) this.pon(this.orden.get(id)); this.enseña(id, ...p); } }; c.addEventListener('pointerup', fin); c.addEventListener('pointercancel', e => this.punteros.delete(e.pointerId)); c.addEventListener('pointerleave', () => { this.globo.hidden = true; });
    }
  }
  const montar = el => { if (el.visor || !B[el.dataset.visor] || !el.offsetWidth) return; el.visor = new Visor(el); };
  window.montarVisores = () => document.querySelectorAll('[data-visor]').forEach(montar);
  document.fonts && document.fonts.ready.then(() => document.querySelectorAll('[data-visor]').forEach(e => e.visor && e.visor.dibuja()));
})();
