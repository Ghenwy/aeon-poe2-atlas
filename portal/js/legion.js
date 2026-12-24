/* La escena de la legión. Las luces las ponen los esbirros: sin ejército, no hay luz.

   const escena = Legion.montar(contenedor, { foco: 0.64 });
   escena.poner({ piromanos: 5, espiritus: 10, constructos: 14, sabuesos: 3 });
   Con { retrato: true } sale solo la invocadora, en grande. */
(() => {
  const { esqueleto, constructo, sabueso, invocadora, craneo, azar } = window.Figuras;
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");

  const NIEBLA = `
precision mediump float;
uniform vec2 uR; uniform float uT, uV, uF; uniform vec2 uC; uniform vec3 uL;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(17.,9.2);a*=.5;}return s;}
void main(){
 vec2 u=gl_FragCoord.xy/uR; float as=uR.x/uR.y; vec2 p=vec2(u.x*as,u.y);
 vec2 c=vec2(uC.x*as,uC.y);
 vec2 q=vec2(fbm(p*1.6+vec2(uT*.018,0.)),fbm(p*1.7-vec2(uT*.013,3.)));
 float f=fbm(p*2.1+q*1.5+vec2(-uT*.022,uT*.006));
 if(uF>.5){
  // Niebla baja, delante de las figuras
  float b=smoothstep(.36,.0,u.y)*smoothstep(.25,.85,f+.22);
  vec3 k=mix(vec3(.10,.17,.18),vec3(.26,.18,.13),uV*.5*smoothstep(1.1,.0,abs(p.x-c.x)));
  gl_FragColor=vec4(k*b,b*.8);return;
 }
 float d=distance(p,c)*(as<1.?1.7:1.);
 vec3 col=mix(vec3(.020,.032,.036),vec3(.050,.088,.094),smoothstep(1.05,.2,u.y));
 col+=vec3(.16,.27,.27)*exp(-d*d*4.2)*(.5+.75*f)*(.6+.4*uV);
 col+=vec3(.40,.44,.35)*exp(-d*d*20.)*(.32+.5*f)*(.55+.45*uV);
 // Horizonte: el fuego del ejército enciende la niebla
 float hz=exp(-pow((u.y-.30)*4.6,2.));
 col+=vec3(.62,.24,.07)*hz*uV*(.3+1.25*f*f)*smoothstep(1.35,.1,abs(p.x-c.x));
 col+=vec3(.09,.14,.14)*hz*(.35+f);
 col+=uL*exp(-d*d*5.)*(.25+.8*f);
 // Haces desde el centro
 vec2 e=(p-c)/max(d,.001);
 float ray=pow(n(e*3.4+vec2(uT*.03,7.)),3.)*1.25*exp(-d*1.9);
 col+=(vec3(.16,.24,.22)+uL*.6)*ray*(.35+.65*uV);
 col*=.62+.72*f;
 col*=1.-.55*pow(abs(u.x-.5)*1.5,3.);
 col+=(h(gl_FragCoord.xy+uT)-.5)*.018;
 gl_FragColor=vec4(col,1.);
}`;

  function pantallaNiebla(lienzo, frente) {
    const gl = lienzo.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return null;
    const compilar = (tipo, texto) => {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, texto);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    const vs = compilar(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}");
    const fs = compilar(gl.FRAGMENT_SHADER, NIEBLA);
    if (!vs || !fs) return null;
    const pr = gl.createProgram();
    gl.attachShader(pr, vs);
    gl.attachShader(pr, fs);
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(pr, 0, "a");
    gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(["uR", "uT", "uV", "uF", "uC", "uL"].map((k) => [k, gl.getUniformLocation(pr, k)]));
    return (t, vida, cx, cy, luz) => {
      gl.uniform3f(u.uL, ...luz);
      gl.viewport(0, 0, lienzo.width, lienzo.height);
      gl.uniform2f(u.uR, lienzo.width, lienzo.height);
      gl.uniform1f(u.uT, t);
      gl.uniform1f(u.uV, vida);
      gl.uniform1f(u.uF, frente ? 1 : 0);
      gl.uniform2f(u.uC, cx, cy);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  }

  /* Pinta una figura una sola vez y la ilumina: contraluz frío arriba, fuego propio y sombra abajo. */
  function sprite(pintar, alto, { ancho = 1.3, arriba = 1.45, sombra = 0.8, luz = "140,190,180", calor = 0, tinte = 0, origen = null }) {
    const m = 6, w = Math.ceil(alto * ancho * 2 + m * 2), h = Math.ceil(alto * arriba + m * 2);
    const nuevo = () => Object.assign(document.createElement("canvas"), { width: w, height: h });
    const lienzo = nuevo(), c = lienzo.getContext("2d");
    c.translate(w / 2, h - m);
    c.scale(alto, alto);
    const datos = pintar(c);
    c.setTransform(1, 0, 0, 1, 0, 0);

    const forma = nuevo(), f = forma.getContext("2d");
    f.drawImage(lienzo, 0, 0);

    const px = ([x, y]) => [w / 2 + x * alto, h - m + y * alto];
    c.globalCompositeOperation = "source-atop";
    // 1. Casi todo es sombra
    c.fillStyle = `rgba(7,11,12,${sombra})`;
    c.fillRect(0, 0, w, h);
    // 2. Fuego en la mano o en las fauces
    const foco = origen || datos.fuego;
    if (foco && calor) {
      const [x, y] = px(foco), g = c.createRadialGradient(x, y, 0, x, y, alto * 0.75);
      g.addColorStop(0, `rgba(255,176,92,${0.85 * calor})`);
      g.addColorStop(0.3, `rgba(226,104,36,${0.5 * calor})`);
      g.addColorStop(1, "rgba(120,40,12,0)");
      c.globalCompositeOperation = "source-atop";
      const relieve = nuevo(), r = relieve.getContext("2d");
      r.drawImage(forma, 0, 0);
      r.globalCompositeOperation = "multiply";
      r.fillStyle = g;
      r.fillRect(0, 0, w, h);
      r.globalCompositeOperation = "destination-in";
      r.fillStyle = g;
      r.fillRect(0, 0, w, h);
      c.globalCompositeOperation = "lighter";
      c.drawImage(relieve, 0, 0);
    }
    // 3. Filo de contraluz: la forma menos ella misma desplazada
    const filo = nuevo(), e = filo.getContext("2d"), d = Math.max(1, alto * 0.006);
    e.drawImage(forma, 0, 0);
    e.globalCompositeOperation = "destination-out";
    e.drawImage(forma, 0, d * 1.6);
    e.globalCompositeOperation = "source-in";
    const g = e.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, `rgba(${luz},.95)`);
    g.addColorStop(0.55, `rgba(${luz},.4)`);
    g.addColorStop(1, `rgba(${luz},0)`);
    e.fillStyle = g;
    e.fillRect(0, 0, w, h);
    c.globalCompositeOperation = "lighter";
    c.drawImage(filo, 0, 0);
    // 4. Bruma según la distancia
    c.globalCompositeOperation = "source-atop";
    const bruma = c.createLinearGradient(0, 0, 0, h);
    bruma.addColorStop(0, `rgba(58,86,86,${tinte})`);
    bruma.addColorStop(1, `rgba(74,66,54,${Math.min(0.9, tinte * 1.5)})`);
    c.fillStyle = bruma;
    c.fillRect(0, 0, w, h);
    return { lienzo, w, h, m, ojos: datos.ojos, fuego: datos.fuego, alto };
  }

  function brillo(tam, paradas) {
    const l = Object.assign(document.createElement("canvas"), { width: tam, height: tam }), c = l.getContext("2d");
    const g = c.createRadialGradient(tam / 2, tam / 2, 0, tam / 2, tam / 2, tam / 2);
    paradas.forEach(([p, k]) => g.addColorStop(p, k));
    c.fillStyle = g;
    c.fillRect(0, 0, tam, tam);
    return l;
  }
  const LUZ = {
    brasa: brillo(64, [[0, "rgba(255,214,140,.95)"], [0.25, "rgba(255,132,46,.6)"], [0.6, "rgba(190,52,14,.18)"], [1, "rgba(120,20,0,0)"]]),
    halo: brillo(128, [[0, "rgba(255,140,56,.42)"], [0.4, "rgba(220,82,24,.15)"], [1, "rgba(160,40,0,0)"]]),
    alma: brillo(64, [[0, "rgba(222,255,244,1)"], [0.2, "rgba(120,236,208,.75)"], [0.55, "rgba(52,150,140,.2)"], [1, "rgba(20,90,90,0)"]]),
    ojo: brillo(32, [[0, "rgba(255,236,190,1)"], [0.3, "rgba(255,150,60,.85)"], [1, "rgba(200,60,10,0)"]]),
  };

  // Filas de fondo a frente: suelo, altura y bruma.
  const FILAS = [
    { y: 0.672, h: 0.155, tinte: 0.5 },
    { y: 0.708, h: 0.21, tinte: 0.3 },
    { y: 0.755, h: 0.275, tinte: 0.13 },
    { y: 0.805, h: 0.35, tinte: 0 },
  ];
  // [tipo, fila, x respecto al foco en anchos de escena]. El orden es el orden en que se levantan.
  const PUESTOS = {
    piromanos: [[2, -0.135], [2, 0.14], [1, -0.075], [1, 0.082], [2, 0.262], [2, -0.262], [1, -0.195], [1, 0.205], [2, 0.372], [1, 0.31], [2, -0.385], [1, -0.32], [1, -0.43], [2, -0.5]],
    constructos: [[3, 0.175], [3, -0.2], [2, -0.06], [3, 0.31], [3, -0.32], [2, 0.2], [2, -0.205], [3, -0.44], [2, 0.32], [1, -0.02], [2, -0.33], [1, 0.145], [1, -0.14], [3, -0.56]],
    sabuesos: [[3, -0.115], [3, 0.098], [2, 0.075]],
    espiritus: [[2, -0.1], [2, 0.17], [1, -0.02], [1, 0.1], [2, -0.21], [2, 0.27], [1, -0.15], [1, 0.22], [2, 0.03], [2, -0.3]],
  };
  // La tropa del fondo no cuenta como tuya: son siluetas en la niebla.
  const FONDO = Array.from({ length: 26 }, (_, i) => -0.68 + i * 0.054);

  function montar(caja, opciones = {}) {
    const cfg = { foco: 0.64, focoMovil: 0.5, lider: true, retrato: false, mando: null, ...opciones };
    const capa = (clase) => {
      const l = document.createElement("canvas");
      l.className = clase;
      l.setAttribute("aria-hidden", "true");
      caja.append(l);
      return l;
    };
    const fondoL = capa("niebla-fondo"), cielo = document.createElement("div");
    cielo.className = "cielo";
    caja.append(cielo);
    const tropaL = capa("tropa"), frenteL = capa("niebla-frente");
    const fondo = pantallaNiebla(fondoL, false), frente = pantallaNiebla(frenteL, true);
    caja.classList.toggle("sin-webgl", !fondo);
    const c = tropaL.getContext("2d");

    let W = 0, H = 0, nivel = 1, dpr = 1, foco = 0.5, figuras = [], lider = null, t0 = performance.now(), previo = 0;
    let tope = 1.75, lentos = 0, tono = [0, 0, 0], vida = 0, visible = true, pedido = 0;
    const cuenta = { piromanos: 0, espiritus: 0, constructos: 0, sabuesos: 0 };
    const chispas = Array.from({ length: 70 }, (_, i) => ({ s: i * 0.618 % 1, x: (i * 0.37) % 1, v: 0.5 + ((i * 0.77) % 1), a: (i * 0.53) % 1 }));

    function crear() {
      const antes = new Map(figuras.map((f) => [f.id, f.t]));
      const escala = Math.min(H, W * 1.22), ancho = Math.max(W, H * 0.95);
      figuras = [];
      const poner = (tipo, i, fila, dx, pintar, op, k = 1) => {
        const F = FILAS[fila], alto = F.h * escala * k;
        const id = tipo + i, r = azar(i * 91 + tipo.length * 7);
        const y = H * nivel * (F.y + (r() - 0.5) * 0.014);
        figuras.push({ id, tipo, i, fila, x: W * foco + dx * ancho, y, alto, s: sprite(pintar, alto, { tinte: F.tinte, ...op }), voltea: op.voltea || false, fase: r() * 9, t: antes.get(id) ?? 0, espera: 0 });
      };
      if (!cfg.retrato) FONDO.forEach((dx, i) => {
        const r = azar(i + 400);
        poner("fondo", i, 0, dx + (r() - 0.5) * 0.02, (g) => esqueleto(g, ["guerrero", "tirador", "guerrero"][i % 3], i + 60), { sombra: 0.9, luz: "110,150,145" }, 0.82 + r() * 0.3);
      });
      PUESTOS.piromanos.forEach(([f, dx], i) => poner("piromanos", i, f, dx, (g) => esqueleto(g, "piromano", i * 13 + 5), { sombra: 0.78, calor: 1 }));
      PUESTOS.constructos.forEach(([f, dx], i) => poner("constructos", i, f, dx, (g) => constructo(g, i * 5 + 2), { sombra: 0.76, arriba: 1.15 }, 0.36));
      PUESTOS.sabuesos.forEach(([f, dx], i) => poner("sabuesos", i, f, dx, (g) => sabueso(g, i + 2), { sombra: 0.12, calor: 0.8, luz: "255,176,120", arriba: 1.4, voltea: dx < 0 }, 0.47));
      PUESTOS.espiritus.forEach(([f, dx], i) => {
        const r = azar(i * 31 + 9);
        poner("espiritus", i, f, dx, (g) => {
          g.fillStyle = "#c98f55"; g.strokeStyle = "#2a1006"; g.lineWidth = 0.035;
          craneo(g, 0, -0.5, 0.33, (r() - 0.5) * 0.7, 0.5);
          return { ojos: [[-0.13, -0.49], [0.13, -0.49]], fuego: [0, -0.4] };
        }, { sombra: 0.62, calor: 1, luz: "255,176,92", arriba: 1.2 }, 0.17 + r() * 0.05);
        const f0 = figuras[figuras.length - 1];
        f0.vuelo = escala * (0.12 + r() * 0.2) * (f === 2 ? 1.15 : 1);
      });
      figuras.sort((a, b) => a.fila - b.fila || (a.tipo === "espiritus") - (b.tipo === "espiritus") || a.y - b.y);
      if (cfg.lider) {
        const alto = cfg.retrato ? Math.min(H * 0.57, W * 0.8) : 0.37 * escala;
        lider = { x: W * foco, y: cfg.retrato ? H * (W < 760 * dpr ? 0.62 : 0.93) : H * nivel * 0.775, alto, s: sprite(invocadora, alto, { sombra: cfg.retrato ? 0.3 : 0.42, luz: cfg.retrato ? "255,196,170" : "168,214,200", calor: 0 }) };
      }
    }

    function medir() {
      const r = caja.getBoundingClientRect();
      if (!r.width || !r.height) return;
      W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, tope);
      // El suelo se apoya en el borde superior del panel de mando, sea cual sea la pantalla.
      if (cfg.mando) nivel = Math.min(1.08, Math.max(0.5, (cfg.mando.getBoundingClientRect().top - r.top + 8) / r.height / FILAS[3].y));
      foco = W < 760 ? cfg.focoMovil : cfg.foco;
      caja.style.setProperty("--foco", foco * 100 + "%");
      tropaL.width = W * dpr; tropaL.height = H * dpr;
      for (const l of [fondoL, frenteL]) { l.width = Math.max(2, W * 0.42); l.height = Math.max(2, H * 0.42); }
      // Las figuras se pintan a resolución real y se colocan en píxeles CSS.
      const [w, h] = [W, H];
      W = w * dpr; H = h * dpr;
      crear();
      lomas = crearLomas();
    }

    const suave = (t) => 1 - Math.pow(1 - t, 3);
    const luz = (img, x, y, r, a = 1) => { c.globalAlpha = a; c.drawImage(img, x - r, y - r, r * 2, r * 2); };

    function llama(x, y, r, t, fase) {
      for (let k = 0; k < 7; k++) {
        const p = (t * 1.25 + k / 7 + fase) % 1, a = Math.sin(p * Math.PI);
        luz(LUZ.brasa, x + Math.sin(t * 6 + k * 2.1 + fase * 7) * r * 0.22 * p, y - p * r * 1.9, r * (0.95 - p * 0.62), a * 0.85);
      }
    }

    // Cada fila pisa una loma irregular que tapa los pies de la fila de atrás.
    function crearLomas() {
      const puntos = Math.ceil(W / (9 * dpr));
      return FILAS.map((F, i) => {
        const r = azar(i * 77 + 3), base = H * nivel * (F.y - 0.004), amp = H * (0.006 + i * 0.0025), fases = [r() * 9, r() * 9, r() * 9];
        const linea = new Path2D(), masa = new Path2D();
        masa.moveTo(0, H);
        for (let k = 0; k <= puntos; k++) {
          const x = (k / puntos) * W, u = x / H;
          let y = base + Math.sin(u * 5 + fases[0]) * amp + Math.sin(u * 13 + fases[1]) * amp * 0.5 + (r() - 0.5) * amp * 0.35;
          if (r() < 0.04) y -= amp * 0.5;
          if (cfg.lider && i === 3) y += amp;
          masa.lineTo(x, y);
          k ? linea.lineTo(x, y) : linea.moveTo(x, y);
        }
        masa.lineTo(W, H);
        masa.closePath();
        return { linea, masa, base };
      });
    }
    let lomas = [];

    function loma(i) {
      const L = lomas[i], k = 1 - i / 3, v = vida;
      const g = c.createLinearGradient(0, L.base - H * 0.01, 0, L.base + H * 0.11);
      g.addColorStop(0, `rgb(${Math.round(13 + k * 22 + v * (4 + k * 34))},${Math.round(17 + k * 24 + v * k * 8)},${Math.round(17 + k * 24 - v * k * 10)})`);
      g.addColorStop(1, "rgb(9,12,12)");
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";
      c.fillStyle = g;
      c.fill(L.masa);
      const filo = c.createLinearGradient(W * foco - H * 0.9, 0, W * foco + H * 0.9, 0);
      filo.addColorStop(0, "rgba(120,150,140,.05)");
      filo.addColorStop(0.5, `rgba(${Math.round(130 + v * 110)},${Math.round(160 - v * 20)},${Math.round(145 - v * 60)},${0.12 + v * 0.2})`);
      filo.addColorStop(1, "rgba(120,150,140,.05)");
      c.strokeStyle = filo;
      c.lineWidth = dpr * 1.1;
      c.stroke(L.linea);
    }

    function pintar(ahora) {
      pedido = 0;
      const dt = Math.max(0, Math.min(0.05, (ahora - previo) / 1000)), t = quieto.matches ? 4 : Math.max(0, ahora - t0) / 1000;
      // Si el equipo va justo, baja la resolución una vez en lugar de ir a tirones.
      if (tope > 1 && ahora - previo > 30 && ahora - previo < 400) { if (++lentos > 50) { tope = 1; medir(); } } else if (lentos) lentos--;
      previo = ahora;
      let mias = 0, pesos = 0, inquieto = false;
      for (const f of figuras) {
        const meta = f.tipo === "fondo" ? 1 : f.i < cuenta[f.tipo] ? 1 : 0;
        if (f.espera > 0) { f.espera -= dt; inquieto = true; }
        else if (f.t !== meta) {
          const paso = quieto.matches ? 1 : dt / (meta ? 1.15 : 0.55);
          f.t = meta ? Math.min(1, f.t + paso) : Math.max(0, f.t - paso);
          inquieto = true;
        }
        if (f.tipo !== "fondo") { const p = f.tipo === "piromanos" ? 2 : 1; mias += f.t * p; pesos += p; }
      }
      const metaVida = Math.pow(mias / pesos, 0.7);
      vida += (metaVida - vida) * (quieto.matches ? 1 : Math.min(1, dt * 2.4));
      caja.style.setProperty("--vida", vida.toFixed(3));
      if (fondo) { fondo(t, vida, foco, 0.62, tono); frente(t, vida, foco, 0.62, tono); }

      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, W, H);
      let fila = 0, liderHecho = !lider;
      const pintarLider = () => {
        liderHecho = true;
        const { x, y, alto, s } = lider, pulso = 0.85 + Math.sin(t * 1.7) * 0.15;
        c.globalCompositeOperation = "lighter";
        luz(LUZ.alma, x, y - alto * 0.6, alto * 0.95, 0.13 * pulso);
        c.globalCompositeOperation = "source-over";
        c.globalAlpha = 1;
        c.drawImage(s.lienzo, x - s.w / 2, y - s.h + s.m);
        c.globalCompositeOperation = "lighter";
        const [fx, fy] = [x + s.fuego[0] * alto, y + s.fuego[1] * alto];
        luz(LUZ.alma, fx, fy, alto * 0.3, 0.55 * pulso);
        luz(LUZ.alma, fx, fy, alto * 0.09, pulso);
        for (const [ox, oy] of s.ojos) luz(LUZ.alma, x + ox * alto, y + oy * alto, alto * 0.022, pulso);
        c.globalCompositeOperation = "source-over";
      };
      if (!cfg.retrato) loma(0);
      for (const f of figuras) {
        while (f.fila > fila && !cfg.retrato) { fila++; if (fila === 3 && !liderHecho) pintarLider(); loma(fila); }
        if (f.t <= 0) continue;
        const e = suave(f.t), s = f.s, vaiven = quieto.matches ? 0 : Math.sin(t * 1.1 + f.fase) * 0.012;
        c.save();
        if (f.vuelo) {
          const x = f.x + Math.sin(t * 0.7 + f.fase) * f.alto * 0.5, y = f.y - f.vuelo * e + Math.sin(t * 1.3 + f.fase * 2) * f.alto * 0.2;
          c.globalCompositeOperation = "lighter";
          luz(LUZ.halo, x, y - f.alto * 0.4, f.alto * 1.7, e * 0.6);
          // Estela: posiciones pasadas del mismo vuelo
          for (let k = 9; k > 0; k--) {
            const u = t - k * 0.07, a = 1 - k / 10;
            luz(LUZ.brasa, f.x + Math.sin(u * 0.7 + f.fase) * f.alto * 0.5 - Math.cos(f.fase * 5) * k * f.alto * 0.1, f.y - f.vuelo * e + Math.sin(u * 1.3 + f.fase * 2) * f.alto * 0.2 - f.alto * (0.5 + k * 0.13), f.alto * (0.16 + a * 0.36) * e, a * 0.6);
          }
          llama(x, y - f.alto * 0.42, f.alto * 0.5 * e, t, f.fase);
          c.globalCompositeOperation = "source-over";
          c.globalAlpha = e;
          c.drawImage(s.lienzo, x - s.w / 2, y - s.h + s.m);
          c.globalCompositeOperation = "lighter";
          for (const [ox, oy] of s.ojos) luz(LUZ.ojo, x + ox * f.alto, y + oy * f.alto, f.alto * 0.13, e);
          llama(x, y - f.alto * 0.72, f.alto * 0.36 * e, t * 1.2, f.fase + 0.4);
          c.restore();
          continue;
        }
        const hunde = (1 - e) * f.alto * 1.25, tiembla = f.t < 1 && f.t > 0 ? Math.sin(t * 46 + f.fase) * f.alto * 0.006 : 0;
        c.beginPath();
        c.rect(0, 0, W, f.y + f.alto * 0.03);
        c.clip();
        c.translate(f.x + tiembla, f.y + hunde);
        c.transform(f.voltea ? -1 : 1, 0, vaiven, 1, 0, 0);
        c.globalAlpha = 1;
        c.drawImage(s.lienzo, -s.w / 2, -s.h + s.m);
        c.globalCompositeOperation = "lighter";
        if (f.tipo !== "fondo") {
          if (s.fuego) {
            const [x, y] = [s.fuego[0] * f.alto, s.fuego[1] * f.alto], g = f.tipo === "sabuesos" ? 0.09 : 0.075;
            luz(LUZ.halo, x, y, f.alto * 0.6, 0.75 * e * (0.88 + Math.sin(t * 9 + f.fase) * 0.12));
            llama(x, y, f.alto * g, t, f.fase);
          }
          const abre = Math.max(0, (f.t - 0.6) / 0.4);
          for (const [x, y] of s.ojos) luz(LUZ.ojo, x * f.alto, y * f.alto, f.alto * (f.tipo === "constructos" ? 0.07 : 0.021), abre * (0.8 + Math.sin(t * 3 + f.fase) * 0.2));
        } else for (const [x, y] of s.ojos) luz(LUZ.ojo, x * f.alto, y * f.alto, f.alto * 0.016, 0.5 * vida);
        c.restore();
        // Tierra que salta al levantarse
        if (f.t > 0 && f.t < 1 && f.tipo !== "fondo") {
          c.globalCompositeOperation = "lighter";
          for (let k = 0; k < 6; k++) luz(LUZ.brasa, f.x + (k - 2.5) * f.alto * 0.09, f.y - Math.sin(f.t * Math.PI) * f.alto * (0.05 + ((k * 0.37) % 0.2)), f.alto * 0.018, 0.7 * (1 - f.t));
          c.globalCompositeOperation = "source-over";
        }
      }
      if (!liderHecho) pintarLider();
      if (!cfg.retrato) for (; fila < 3; ) loma(++fila);
      const suelo = c.createLinearGradient(0, H * nivel * 0.81, 0, H);
      suelo.addColorStop(0, "rgba(8,11,11,0)"); suelo.addColorStop(0.45, "rgba(8,11,11,.8)"); suelo.addColorStop(1, "rgba(8,11,11,1)");
      c.globalAlpha = 1; c.fillStyle = suelo; c.fillRect(0, H * nivel * 0.81, W, H);
      // Pavesas
      c.globalCompositeOperation = "lighter";
      for (const p of chispas) {
        const k = (t * 0.05 * p.v + p.s) % 1, x = ((p.x + Math.sin(t * 0.3 + p.a * 9) * 0.02) % 1) * W, y = H * (0.86 - k * 0.8);
        luz(LUZ.brasa, x, y, dpr * (1.2 + p.a * 2.2), Math.sin(k * Math.PI) * 0.85 * (cfg.retrato ? 0.8 : vida));
      }
      c.globalCompositeOperation = "source-over";
      c.globalAlpha = 1;
      if ((!quieto.matches || inquieto) && visible) pedir();
    }
    const pedir = () => { if (!pedido) pedido = requestAnimationFrame(pintar); };

    medir();
    let espera;
    new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(() => { medir(); pedir(); }, 120); }).observe(caja);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting && !document.hidden; if (visible) { previo = performance.now(); pedir(); } }).observe(caja);
    document.addEventListener("visibilitychange", () => { visible = !document.hidden; if (visible) { previo = performance.now(); pedir(); } });
    pedir();

    return {
      cielo,
      teñir(hex) { tono = [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) * 0.42); pedir(); },
      maximos: Object.fromEntries(Object.entries(PUESTOS).map(([k, v]) => [k, v.length])),
      poner(nueva, escalonado = 0.06) {
        for (const k in nueva) {
          const antes = cuenta[k];
          cuenta[k] = Math.min(nueva[k], PUESTOS[k].length);
          for (const f of figuras) if (f.tipo === k && f.i >= antes && f.i < cuenta[k] && !quieto.matches) f.espera = (f.i - antes) * escalonado;
        }
        pedir();
      },
    };
  }

  window.Legion = { montar };
})();
