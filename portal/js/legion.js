/* La escena de la legión: una nave en ruinas y un ejército que se levanta según lo que pagues.
   Todo son renders propios en dos tomas: luz fría (_f) y luz de la familia (_h). Aquí se suman,
   y por eso el fuego puede parpadear y la nave se enciende con cada esbirro.

   const escena = Legion.montar(contenedor, { foco: 0.64, mando: elemento, plan: [["piromanos", 14], ["sabuesos", 1]] });
   escena.poner({ piromanos: 5, sabuesos: 1 });
   await escena.formar([["guardia", 14], ["espiritus", 14]]);
   plan: cuántos caben como mucho de cada tropa. La primera se lleva los mejores sitios. Una tropa
   sin modelo sale como una llama de alma, así la cuenta de la escena no miente.
   libre: hasta dónde llega la tropa alta por la izquierda, para no pisar el texto.
   lider: quién preside la escena. Es el nombre de un modelo; formar(plan, "druida") lo cambia. Sin él no hay nadie.
   suelo: a qué altura pisa la primera fila, de 0 a 1, cuando no hay panel de mando.
   Con js/escena.js delante, la nave tiene profundidad: cada fila se mueve según lo lejos que esté y toda la
   nave toma la luz de la familia que encabeza el ejército. Sin él se ve la nave plana de siempre.
   En una página basta con <section class="umbral" data-lider="bruja" data-tropa="guardia:6,espiritus:5">.
   Con { familias: ["lobos"] } cada tropa va a sus sitios de siempre, sin repartir. */
(() => {
  const quieto = window.Aeon?.quieto ?? matchMedia("(prefers-reduced-motion: reduce)");
  const toca = window.Aeon?.toca ?? (() => true);
  const RUTA = (window.Aeon?.RUTA ?? "") + "img/legion/";
  const D = window.LEGION; // medidas de cada render: js/datos-renders.js

  /* ---------- Imágenes ---------- */
  const cache = new Map();
  // Las figuras están también a mitad de tamaño, en media/. Si falta la mediana vale la grande.
  function imagen(n, mediana) {
    const ruta = (mediana === true ? "media/" : "") + n;
    if (!cache.has(ruta)) cache.set(ruta, new Promise((bien, mal) => {
      const i = new Image();
      // La que falla no se queda guardada: así se puede volver a pedir
      const falla = (e) => { cache.delete(ruta); mal(e); };
      i.onload = () => bien(i);
      i.onerror = () => mediana === true ? imagen(n).then(bien, falla) : falla(new Error("No se pudo cargar " + n));
      i.src = RUTA + ruta + ".webp";
    }));
    return cache.get(ruta);
  }

  /* ---------- Bruma delante de la tropa ---------- */
  const NIEBLA = `
out vec4 o; uniform vec2 uR,uC,uFin; uniform float uT,uV;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(17.,9.2);a*=.5;}return s;}
void main(){
 vec2 u=gl_FragCoord.xy/uR; float as=uR.x/uR.y; vec2 p=vec2(u.x*as,u.y), c=vec2(uC.x*as,uC.y);
 float q=fbm(p*1.7+vec2(uT*.02,-uT*.006));
 float f=fbm(vec2(p.x*1.7,p.y*4.2)+q*1.3+vec2(-uT*.035,uT*.008));
 float suelo=smoothstep(.30,.0,abs(u.y-uC.y+.12))*smoothstep(.36,.86,f+.16);
 float alto=.16*smoothstep(.5,.95,f)*smoothstep(1.,.45,u.y);
 float cerca=smoothstep(1.0,.0,abs(p.x-c.x));
 vec3 k=mix(vec3(.17,.29,.30),vec3(.50,.27,.13),uV*.75*cerca);
 float a=suelo*.42+alto;
 o=vec4(k*a,a*.62)*clamp((uFin.y-1.+u.y)/(uFin.y-uFin.x),0.,1.);
}`;
  function bruma(l) {
    const m = window.Aeon && Aeon.nivel() !== "apagadas" ? Aeon.lienzo(l) : null;
    if (!m) return null;
    const { gl } = m, { p, u, lista } = m.programa(Aeon.TODO, NIEBLA);
    return Object.assign((t, vida, cx, cy, fin) => {
      gl.viewport(0, 0, l.width, l.height);
      gl.useProgram(p);
      gl.uniform2f(u.uR, l.width, l.height);
      gl.uniform2f(u.uC, cx, cy);
      gl.uniform2fv(u.uFin, fin);
      gl.uniform1f(u.uT, t);
      gl.uniform1f(u.uV, vida);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }, { lista });
  }

  /* El pincel: las órdenes del lienzo 2D que usa el ejército, hechas con la gráfica. Son unas 700 piezas por fotograma, y en 2D
     Firefox las calcula con el procesador en cuanto llevan escala o balanceo. Sin gráfica devuelve null y se dibuja en 2D.
     También al abrir la página con doble clic: ahí el navegador no deja pasar las imágenes a la gráfica. */
  function pincel(l, alVolver) {
    const m = window.Aeon && Aeon.nivel() !== "apagadas" && location.protocol !== "file:" ? Aeon.lienzo(l) : null;
    if (!m) return null;
    const { gl, programa, textura } = m, MAX = 3000, V = new Float32Array(MAX * 30), LADOS = [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]];
    let P, texturas, tandas = [], n = 0, vez = 0, ruta = null, pila = [], e = { m: [1, 0, 0, 1, 0, 0], alfa: 1, suma: false, corte: null };
    function preparar() {
      P = programa("in vec2 aP;in vec3 aU;uniform vec2 uR;out vec3 v;void main(){v=aU;vec2 p=aP/uR*2.-1.;gl_Position=vec4(p.x,-p.y,0.,1.);}",
        "in vec3 v;out vec4 o;uniform sampler2D uT;uniform vec2 uR,uFin;void main(){o=texture(uT,v.xy)*v.z*clamp((uFin.y-1.+gl_FragCoord.y/uR.y)/(uFin.y-uFin.x),0.,1.);}", ["aP", "aU"]);
      texturas = new Map();
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 20, 8);
      gl.enable(gl.BLEND);
    }
    preparar();
    l.addEventListener("webglcontextlost", (s) => { s.preventDefault(); P = null; });
    l.addEventListener("webglcontextrestored", () => { preparar(); P.lista.then(alVolver); });
    const por = ([a, b, c, d, x, y]) => { const [A, B, C, D, X, Y] = e.m; e.m = [A * a + C * b, B * a + D * b, A * c + C * d, B * c + D * d, A * x + C * y + X, B * x + D * y + Y]; };
    return {
      lista: P.lista,
      set globalAlpha(v) { e.alfa = v; },
      set globalCompositeOperation(v) { e.suma = v === "lighter"; },
      save() { pila.push({ ...e }); },
      restore() { e = pila.pop() ?? e; },
      setTransform(...t) { e.m = t; },
      transform: (...t) => por(t),
      translate: (x, y) => por([1, 0, 0, 1, x, y]),
      scale: (x, y) => por([x, 0, 0, y, 0, 0]),
      rotate: (r) => por([Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0]),
      beginPath() { ruta = null; },
      // Solo recortes rectos: el suelo del que sale cada figura y el de su reflejo
      rect(x, y, w, h) { const [A, , , D, X, Y] = e.m; ruta = [A * x + X, D * y + Y, A * (x + w) + X, D * (y + h) + Y]; },
      clip() { const [a, b, c, d] = ruta, k = e.corte ?? [0, 0, l.width, l.height]; e.corte = [Math.max(k[0], Math.min(a, c)), Math.max(k[1], Math.min(b, d)), Math.min(k[2], Math.max(a, c)), Math.min(k[3], Math.max(b, d))]; },
      clearRect() { n = 0; tandas = []; },
      drawImage(f, ...r) {
        if (!P || e.alfa <= 0 || n >= MAX) return;
        const W = f.naturalWidth || f.width, H = f.naturalHeight || f.height, [sx, sy, sw, sh, dx, dy, dw, dh] = r.length > 4 ? r : [0, 0, W, H, r[0], r[1], r[2] ?? W, r[3] ?? H], [A, B, C, D, X, Y] = e.m;
        let t = texturas.get(f), u = tandas[tandas.length - 1];
        if (!t) texturas.set(f, t = { id: textura(f), uso: 0 });
        t.uso = vez;
        if (u?.t !== t || u.suma !== e.suma || u.corte !== e.corte) tandas.push(u = { t, suma: e.suma, corte: e.corte, desde: n, n: 0 });
        let i = n++ * 30;
        u.n++;
        for (const [p, q] of LADOS) { const x = dx + p * dw, y = dy + q * dh; V[i++] = A * x + C * y + X; V[i++] = B * x + D * y + Y; V[i++] = (sx + p * sw) / W; V[i++] = (sy + q * sh) / H; V[i++] = e.alfa; }
      },
      /* Todo lo del fotograma sale de una vez. Entre las dos alturas de fin se funde con el muro */
      soltar(fin) {
        if (!P) return;
        gl.viewport(0, 0, l.width, l.height);
        gl.disable(gl.SCISSOR_TEST);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(P.p);
        gl.uniform2f(P.u.uR, l.width, l.height);
        gl.uniform2fv(P.u.uFin, fin);
        gl.bufferData(gl.ARRAY_BUFFER, V.subarray(0, n * 30), gl.DYNAMIC_DRAW);
        gl.enable(gl.SCISSOR_TEST);
        for (const { t, suma, corte, desde, n } of tandas) {
          const [a, b, c, d] = (corte ?? [0, 0, l.width, l.height]).map(Math.round);
          if (c <= a || d <= b) continue;
          gl.scissor(a, l.height - d, c - a, d - b);
          gl.blendFunc(gl.ONE, suma ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
          gl.bindTexture(gl.TEXTURE_2D, t.id);
          gl.drawArrays(gl.TRIANGLES, desde * 6, n * 6);
        }
        // Las figuras de un ejército que ya se fue dejan su sitio
        if (++vez % 300 === 0) for (const [f, t] of texturas) if (vez - t.uso > 300) { gl.deleteTexture(t.id); texturas.delete(f); }
      },
    };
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
    brasa: brillo(64, [[0, "rgba(255,224,160,1)"], [0.18, "rgba(255,140,50,.7)"], [0.6, "rgba(190,52,14,.12)"], [1, "rgba(120,20,0,0)"]]),
    halo: brillo(128, [[0, "rgba(255,140,56,.40)"], [0.35, "rgba(220,82,24,.14)"], [1, "rgba(160,40,0,0)"]]),
    alma: brillo(128, [[0, "rgba(210,255,242,.9)"], [0.12, "rgba(120,236,208,.5)"], [0.45, "rgba(52,150,140,.12)"], [1, "rgba(20,90,90,0)"]]),
    sombra: brillo(64, [[0, "rgba(1,4,4,.95)"], [0.45, "rgba(1,4,4,.6)"], [1, "rgba(1,4,4,0)"]]),
    ojo: brillo(48, [[0, "rgba(255,232,180,1)"], [0.22, "rgba(255,140,48,.8)"], [0.55, "rgba(230,70,12,.16)"], [1, "rgba(200,60,10,0)"]]),
  };
  const azar = (s) => () => ((s = (s * 16807 + 11) % 2147483647) & 0xffffff) / 0x1000000;

  // La escena y los perfiles comparten los focos proyectados por la cámara de Blender.
  const luces = new Map();
  function lucesDe(color) {
    if (!luces.has(color)) luces.set(color, {
      halo: brillo(160, [[0, color + "90"], [.22, color + "48"], [.65, color + "0c"], [1, color + "00"]]),
      chispa: brillo(52, [[0, "#ffffff"], [.18, color], [.48, color + "60"], [1, color + "00"]]),
    });
    return luces.get(color);
  }
  function iluminar(c, modelo, color, t, x, y, w, h, fuerza = 1, detalle = false, m = D[modelo]) {
    const hielo = modelo.startsWith("escarcha"), d = Math.max(w, h);
    const { halo, chispa } = lucesDe(color);
    c.save();
    c.globalCompositeOperation = "lighter";
    function destello(tipo, cx, cy, r, a) {
      if (r < 0.7) return; // no llega a un píxel
      c.globalAlpha = Math.min(1, fuerza * a);
      c.drawImage(tipo, cx-r, cy-r, 2*r, 2*r);
    }
    for (const [u,v,ve=1] of m.ojos) destello(chispa, x+u*w, y+v*h, d*(hielo ? .019 : .015), .95*ve);
    for (const [i,[u,v,ve=1]] of m.fuego.entries()) {
      const cx=x+u*w, cy=y+v*h, pulso=ve*(.82+.17*Math.sin(2*t+i));
      const escala = hielo ? 1 : .66;
      destello(halo, cx, cy, d*.31*escala, pulso*.68);
      const n = detalle ? (hielo ? 34 : 24) : 7;
      for (let k=0; k<n; k++) {
        const fase = (k*.618 + i*.381 + t*(.16+.035*(k%4)))%1;
        const angulo = k*5.31 + i*2.1 + t*.55;
        const radio = d*escala*(.015+.14*fase)*(.64+.36*Math.cos(k*11));
        const px = cx + Math.cos(angulo)*radio, py = cy + Math.sin(angulo)*radio*.72 + d*(fase-.4)*(hielo ? .29 : -.23);
        const a = Math.sin(fase*Math.PI)*pulso;
        destello(chispa,px,py,d*(.0028+.0016*(k%4)),a);
        if (hielo && detalle && k%4===0) {
          c.save();
          c.translate(px,py);
          c.rotate(angulo);
          c.fillStyle=color;
          c.fillRect(-d*.0015,-d*.007,d*.003,d*.014);
          c.restore();
        }
      }
    }
    c.restore();
  }

  /* La nave se renderizó con el horizonte al 58,5 % y cada fila está donde le toca por perspectiva. */
  const HORIZONTE = 0.585, PROPORCION = 2.5;
  const FILAS = [0.15, 0.205, 0.275, 0.36].map((h, i) => ({ h, y: HORIZONTE + h / 1.75, velo: [0.62, 0.36, 0.14, 0][i] }));
  // [fila, x respecto al foco]. El orden es el orden en que se levantan.
  const PUESTOS = {
    guerrero: [[3,-.08],[3,.08],[3,-.29],[3,.29]],
    guardia: [[1,-.38],[1,.38],[1,-.11],[1,.11]],
    enjambre: [[2,.124],[2,-.12],[1,.325],[1,-.325],[2,.3],[1,-.17],[1,.21]],
    escarcha: [[2, -.248], [2, .248], [1, -.31], [1, .31], [1, -.16], [1, .157]],
    lobos: [[3, -.145], [3, .145], [2, -.40], [2, .4]],
    avispa: [[3, .384], [2, -.355]],
    avispaB: [[3, -.384], [2, .355]],
    oso: [[2, -.285], [2, .3]],
    kelari: [[2, .175], [2, -.185]],
    recipiente: [[2, -.165], [2, .165]],
    estandarte: [[2, .215], [2, -.215]],
    arma: [[2, -.145], [2, .15], [1, -.11]],
    artilleria: [[2, .3], [2, -.3], [1, .3]],
    piromanos: [[2, -0.15], [2, 0.165], [1, -0.075], [1, 0.09], [2, 0.31], [2, -0.3], [1, -0.21], [1, 0.225], [1, 0.36], [1, -0.34], [2, -0.45], [2, 0.44], [1, -0.46], [1, 0.02]],
    constructos: [[3, 0.32], [3, -0.35], [2, -0.055], [3, 0.5], [3, -0.54], [2, 0.235], [2, -0.225], [2, 0.38], [2, -0.375], [1, -0.02], [1, 0.155], [1, -0.14], [1, 0.29], [1, -0.28]],
    sabuesos: [[3, -0.135], [3, 0.125], [2, 0.065]],
    espiritus: [[2, -0.115], [2, 0.2], [1, -0.03], [1, 0.12], [2, -0.215], [2, 0.31], [1, -0.17], [1, 0.26], [2, 0.09], [1, 0.38], [2, -0.34], [1, -0.3], [2, 0.42], [1, 0.05]],
  };
  const FONDO = Array.from({ length: 17 }, (_, i) => -0.56 + i * 0.07);
  // Sitios de una tropa numerosa según pelee de cerca o de lejos, y los que quedan libres para las demás.
  const CERCA = ["guerrero", "bruto", "segador", "zombi", "hormigas", "hormigasB", "saqueador", "saqueadorB", "colmillo", "colmilloB", "gorila", "oso", "sangre", "terracota", "arma", "cosechador", "orok", "avispon", "subordinado", "protector", "filocortante", "carcelero"], VUELAN = ["espiritus", "enjambre"], ALADAS = ["avispon"];
  // Los animales miran hacia fuera de la escena y no al azar. El bruto y el maraketh también, o su maza y su arco taparían a quien manda. La segunda pose de los últimos viene ya girada.
  const ANIMALES = ["sabuesos", "lobos", "avispa", "avispaB", "hormigas", "hormigasB", "saqueador", "saqueadorB", "colmillo", "colmilloB", "gorila", "oso", "bruto", "recipiente", "kelari", "cosechador", "cangrejo", "avispon", "maraketh"], CON_GIRADA = ["hormigas", "saqueador", "colmillo", "cosechador", "cangrejo", "avispon", "maraketh"];
  const ANCHOS = ["constructos", "hormigas", "hormigasB", "saqueador", "saqueadorB", "colmillo", "colmilloB", "gorila", "oso", "recipiente", "terracota", "cosechador", "cangrejo"];
  const FRENTE = [[3, .14], [3, -.15], [3, .275], [3, -.3], [2, .075], [2, -.075], [2, .205], [2, -.22], [3, .41], [3, -.44], [2, .34], [2, -.35], [1, .02], [1, .15], [1, -.12], [1, .27], [1, -.25]];
  const DETRAS = [...PUESTOS.piromanos, [2, -.06], [2, .07], [1, .29]];
  const LIBRES = [[2, .235], [2, -.225], [1, .155], [1, -.14], [3, .3], [3, -.3], [1, -.28], [1, .29], [2, .38], [2, -.375], [3, .43], [3, -.45], [1, .44], [1, -.4], [2, .07], [2, -.06]];
  // Cuando no queda ninguno de esos, los huecos sueltos de las dos filas de atrás, del centro hacia fuera.
  const HUECOS = [2, 1].flatMap((fila) => Array.from({ length: 28 }, (_, i) => [fila, (i % 2 ? -1 : 1) * (.02 + .024 * (i >> 1))]));
  const SEPARA = [0, .045, .065, .12];
  function repartir(plan, libre) {
    const ocupado = [[], [], [], []], sitios = {}, [primera, ...otras] = plan, pocas = ([, n]) => n < 7;
    // La primera escoge sus seis mejores sitios y deja pasar a las que son pocas, de menos a más. Si no, una tropa numerosa las dejaría fuera.
    const turnos = primera ? [[primera[0], Math.min(6, primera[1])], ...otras.filter(pocas).sort((a, b) => a[1] - b[1]), primera, ...otras.filter((p) => !pocas(p))] : [];
    turnos.forEach(([tipo, n]) => {
      const vuela = VUELAN.includes(tipo), baja = ["constructos", "sabuesos"].includes(tipo), esPrimera = tipo === primera[0];
      // La que da nombre al ejército se ve siempre delante, aunque pelee de lejos: en un móvil solo caben los dos sitios junto a quien manda. Con sabueso, uno es suyo.
      const delante = esPrimera && !CERCA.includes(tipo) ? [[3, .15], ...(otras.some(([t]) => t === "sabuesos") ? [] : [[3, -.16]])] : [];
      const propios = [...delante, ...(esPrimera ? [] : PUESTOS[tipo] ?? []), ...(CERCA.includes(tipo) ? FRENTE : DETRAS)];
      sitios[tipo] ??= [];
      for (const sitio of vuela ? PUESTOS[tipo] : [...propios, ...LIBRES, ...HUECOS]) {
        const [fila, dx] = sitio;
        if (sitios[tipo].length >= n) break;
        if (sitios[tipo].includes(sitio)) continue;
        // Delante del todo nadie se planta encima de la invocadora.
        if (!vuela && !baja && dx < libre) continue;
        if (!vuela && (ocupado[fila].some((x) => Math.abs(x - dx) < SEPARA[fila]) || (fila === 3 && Math.abs(dx) < .11))) continue;
        if (!vuela) ocupado[fila].push(dx);
        sitios[tipo].push(sitio);
      }
    });
    return sitios;
  }
  const MODELOS = {
    guerrero: ["guerrero0", "guerrero1", "guerrero2"], guardia: ["guardia0", "guardia1", "guardia2"], enjambre: ["enjambre0","enjambre1"],
    escarcha: ["escarcha0", "escarcha1"], lobos: ["lobo0", "lobo1"], avispa: ["avispa2"], avispaB: ["avispa1"],
    piromanos: ["piro0", "piro1", "piro2", "piro3", "piro4", "piro5"], constructos: ["arana0", "arana1", "arana2"],
    sabuesos: ["sabueso0", "sabueso1"], espiritus: ["craneo0", "craneo1", "craneo2"],
    bruto: ["bruto0", "bruto1"], segador: ["desgarrador0", "desgarrador1"], tirador: ["tirador0", "tirador1"], zombi: ["zombi0", "zombi1"],
    clerigo: ["clerigo0", "clerigo1"], tormenta: ["tormenta0", "tormenta1"],
    hormigas: ["hormiga0", "hormiga1"], hormigasB: ["hormiga2"], saqueador: ["saqueador0", "saqueador1"], saqueadorB: ["saqueador2"],
    colmillo: ["colmillo0", "colmillo1"], colmilloB: ["colmillo0"], gorila: ["gorila0"], oso: ["oso0"],
    kelari: ["genio0"], sangre: ["elemental0", "elemental1"], recipiente: ["recipiente0"], estandarte: ["estandarte0"],
    terracota: ["terracota0", "terracota1"], arma: ["viviente0"], artilleria: ["artillero0"],
    cosechador: ["cosechador0", "cosechador1"], fanatico: ["fanatico0", "fanatico1"], orok: ["orok0", "orok1"], cultista: ["cultista0", "cultista1"], maraketh: ["maraketh0", "maraketh1"], carcelero: ["carcelero0", "carcelero1"], cangrejo: ["cangrejo0", "cangrejo1"],
    avispon: ["avispon0", "avispon1"], subordinado: ["subordinado0", "subordinado1"], rompecostillas: ["rompecostillas0"], portaestandarte: ["portaestandarte0"], filocortante: ["filocortante0"], protector: ["protector0", "protector1"],
  };
  const TALLA = { constructos: .74, espiritus: 1.75, lobos: .9, avispa: .77, avispaB: .77, enjambre: .62, bruto: 1.2, hormigas: .66, hormigasB: .66, colmillo: .85, colmilloB: .85, arma: 1.1, artilleria: 1.15, cosechador: .92, cangrejo: .66, avispon: .74 }; // las demás, 1
  const FAMILIA = { escarcha: "escarcha", lobos: "bestia", avispa: "espectro", avispaB: "bestia",
    guerrero: "alma", guardia: "espectro", enjambre: "bestia",
    bruto: "alma", clerigo: "alma", tormenta: "escarcha", segador: "alma", tirador: "alma", zombi: "alma",
    hormigas: "espectro", hormigasB: "bestia", saqueador: "espectro", saqueadorB: "bestia", colmillo: "espectro", colmilloB: "bestia", gorila: "bestia", oso: "bestia",
    kelari: "brasa", sangre: "espectro", recipiente: "espectro", estandarte: "brasa", terracota: "espectro", arma: "brasa", artilleria: "brasa",
    cosechador: "espectro", fanatico: "espectro", orok: "espectro", cultista: "espectro", maraketh: "espectro", carcelero: "espectro", cangrejo: "espectro", avispon: "espectro", subordinado: "espectro", rompecostillas: "espectro", portaestandarte: "espectro", protector: "espectro", filocortante: "espectro" };
  // La luz que lleva quien manda el ejército. Quien no esté aquí lleva la del alma.
  const LIDERES = { druida: "bestia", cazadora: "bestia", exploradora: "espectro", hechicera: "brasa", mercenario: "brasa", guerrero: "brasa", monje: "espectro" };
  // Los ocho personajes juntos, para la página donde se elige clase. El Guerrero va como «titan»: «guerrero» es la tropa.
  const JUNTOS = { hechicera: [3, -.19], bruja: [3, -.055], titan: [3, .075], cazadora: [2, -.25], mercenario: [2, -.125], druida: [2, .01], exploradora: [2, .125], monje: [2, .205] };
  for (const k in JUNTOS) { const quien = k === "titan" ? "guerrero" : k; PUESTOS[k] = [JUNTOS[k]]; MODELOS[k] = [quien]; FAMILIA[k] = LIDERES[quien] ?? "alma"; }
  // Las entradas sin nadie al mando: todos los personajes, o la tropa más vistosa, para el bestiario.
  const GRUPOS = {
    todos: Object.fromEntries(Object.keys(JUNTOS).map((k) => [k, PUESTOS[k]])),
    tropa: { guardia: [[3, 0]], gorila: [[3, -.17]], saqueador: [[3, .155]], recipiente: [[2, .092]], kelari: [[2, -.078]], bruto: [[2, -.272]], espiritus: [[2, -.18], [2, .21], [1, .02]], enjambre: [[2, .26], [1, -.3]] },
    // Los de guias/espectros.html, con el primero de la lista delante. Va antes que los demás porque suya es la luz de la nave.
    espectros: { guardia: [[3, .001]], orok: [[3, .155]], cangrejo: [[3, -.17]], cosechador: [[2, .085]], fanatico: [[2, -.08]], cultista: [[2, -.2]], sangre: [[2, .235]], hormigas: [[2, .335]], saqueador: [[1, -.285]] },
  };

  function montar(caja, opciones = {}) {
    const cfg = { foco: 0.64, mando: null, libre: -1, lider: "bruja", suelo: 0.8, ...opciones };
    const capa = (clase, etiqueta = "canvas") => {
      const l = document.createElement(etiqueta);
      l.className = clase;
      l.setAttribute("aria-hidden", "true");
      caja.append(l);
      return l;
    };
    const nave = capa("nave", "div"), brasas = capa("nave encendida", "div"), tropaL = capa("tropa"), frenteL = capa("bruma");
    const frente = bruma(frenteL), c = pincel(tropaL, () => pedir()) ?? tropaL.getContext("2d");
    // La nave con profundidad. Mientras carga, o si el equipo no puede, se quedan las dos imágenes planas.
    let fondo = window.Escena && Aeon.nivel() !== "apagadas" ? Escena.montar(caja, { escena: "nave", mano: true }) : null, hondo = false;
    fondo?.lista.then((bien) => { hondo = bien; if (!bien) { fondo = null; return; } nave.remove(); brasas.remove(); medir(); teñir(true); pedir(); });
    let quien = cfg.lider;

    let W = 0, H = 0, U = 0, arriba = 0, dpr = 1, foco = 0.5, figuras = [], lider = null, listo = false;
    let t0 = performance.now(), previo = 0, tope = 1.75, lentos = 0, vida = 0, visible = true, pedido = 0, inquieto = true, borde = [0, 1], fin = [2, 3];
    const tipos = cfg.familias ?? ["piromanos", "espiritus", "constructos", "sabuesos"];
    let sitios = cfg.sitios ?? (cfg.plan ? repartir(cfg.plan, cfg.libre) : Object.fromEntries(tipos.map(k => [k, PUESTOS[k]]))), vez = 0;
    const cuenta = Object.fromEntries(Object.keys(sitios).map(k => [k, 0])), img = {};
    const paleta = getComputedStyle(caja);
    const colores = Object.fromEntries(Object.entries(FAMILIA).map(([k, v]) => [k, paleta.getPropertyValue("--"+v).trim()]));
    // De qué color es la luz de una tropa. La que aún no tiene cuerpo la toma de ejercito.js o, en una guía, de su página.
    const familia = (k) => FAMILIA[k] ?? (MODELOS[k] ? "brasa" : window.Ejercito?.TROPAS[k]?.luz ?? caja.closest("[data-luz]")?.dataset.luz ?? "alma");
    const llamas = { alma: { luz: LUZ.alma } };
    const llamaDe = (f) => llamas[f] ??= ((color) => ({ luz: brillo(128, [[0, "rgba(255,255,255,.85)"], [0.12, color + "80"], [0.45, color + "20"], [1, color + "00"]]) }))(paleta.getPropertyValue("--" + f).trim());
    const arde = (k) => !MODELOS[k] || ["piromanos", "sabuesos", "espiritus"].includes(k);
    // La luz de la nave es la de la primera tropa
    function teñir(directo) {
      const [primera] = Object.keys(sitios);
      if (fondo && primera) fondo.teñir(Aeon.color(caja, "--" + familia(primera)), directo);
    }
    const chispas = Array.from({ length: 80 }, (_, i) => ({ s: (i * 0.618) % 1, x: (i * 0.37) % 1, v: 0.5 + ((i * 0.77) % 1), a: (i * 0.53) % 1 }));

    /* Una figura a su tamaño final, con el velo de la distancia ya puesto. Se guarda por modelo y fila.
       Al cambiar de ejército, las que siguen en pie se quedan: rehacerlas todas cada vez llegaba a tumbar WebKit. */
    let hechas = new Map(), previas = hechas;
    function lamina(modelo, talla, velo) {
      const clave = [modelo, Math.round(talla), velo, img[modelo + "_f"].width].join("|"), ya = hechas.get(clave) ?? previas.get(clave);
      if (ya) { hechas.set(clave, ya); return ya; }
      const m = D[modelo], h = Math.ceil(talla * m.alto), w = Math.ceil((h * m.w) / m.h);
      const pasar = (toma, fuerza) => {
        const l = Object.assign(document.createElement("canvas"), { width: w, height: h }), g = l.getContext("2d");
        g.imageSmoothingQuality = "high";
        g.drawImage(img[modelo + "_" + toma], 0, 0, w, h);
        if (velo) {
          g.globalCompositeOperation = "source-atop";
          g.fillStyle = toma === "f" ? `rgba(30,50,53,${velo})` : `rgba(0,0,0,${velo * fuerza})`;
          g.fillRect(0, 0, w, h);
        }
        return l;
      };
      const r = { frio: pasar("f", 1), fuego: pasar("h", 0.55), w, h, m, modelo };
      hechas.set(clave, r);
      return r;
    }

    const hay = (n) => D[n] && img[n + "_f"] && img[n + "_h"];
    function crear() {
      const antes = new Map(figuras.map((f) => [f.id, f.t])), ancho = Math.max(W, U * 0.95);
      const modelos = Object.fromEntries(Object.entries(MODELOS).map(([k, v]) => [k, v.filter(hay)]));
      previas = hechas;
      hechas = new Map();
      figuras = [];
      const poner = (tipo, i, fila, dx, modelo, k = 1) => {
        const F = FILAS[fila], r = azar(i * 91 + tipo.length * 977 + 5), talla = ((F.h * U) / 1.72) * (TALLA[tipo] ?? 1) * k, id = tipo + i;
        r();
        figuras.push({ id, tipo, i, fila, x: W * foco + dx * ancho, y: arriba + U * (F.y + (r() - 0.5) * 0.012), talla, s: modelo && lamina(modelo, Math.round(talla), F.velo), voltea: false, fase: r() * 9, t: antes.get(id) ?? 0, espera: 0, azar: r });
        return figuras[figuras.length - 1];
      };
      // La multitud del fondo son siluetas de la primera tropa de a pie que tenga modelo y no vaya sola.
      const multitud = modelos[Object.keys(sitios).find((k) => ![...VUELAN, "constructos", "sabuesos"].includes(k) && sitios[k].length > 1 && modelos[k]?.length)] ?? [];
      if (multitud.length) FONDO.forEach((dx, i) => { const f = poner("fondo", i, 0, dx + ((i * 0.37) % 1) * 0.03, multitud[(i * 5) % multitud.length]); f.voltea = i % 2 === 1; });
      for (const tipo in sitios) sitios[tipo].forEach(([fila, dx], i) => {
        const suyos = modelos[tipo];
        if (suyos && !suyos.length) return;
        const f = poner(tipo, i, fila, dx, suyos?.[i % suyos.length], tipo === "espiritus" ? 0.72 + ((i * 0.37) % 0.42) : 1);
        f.voltea = ANIMALES.includes(tipo) ? dx > 0 !== (CON_GIRADA.includes(tipo) && i % 2 === 1) : dx > 0 === (i % 3 !== 0);
        if (tipo === "bruto" && sitios.bruto.length < 3 && Math.abs(dx) > .2) f.voltea = !f.voltea; // si va solo y lejos del centro, la maza hacia dentro: hacia fuera se saldría de la pantalla
        if (tipo === "sabuesos") f.y -= U * 0.022; // que el panel de mando no les tape las zarpas
        if (tipo === "enjambre") f.y -= U * .20;
        if (ALADAS.includes(tipo)) f.alza = f.talla * (0.04 + ((i * 0.618) % 1) * 0.5); // cada una a su altura
        if (tipo === "espiritus") f.vuelo = U * (0.15 + ((i * 0.618) % 1) * (W < 760 * dpr ? 0.16 : 0.24));
      });
      figuras.sort((a, b) => a.fila - b.fila || (a.tipo === "espiritus") - (b.tipo === "espiritus") || a.y - b.y);
      lider = null;
      if (quien && hay(quien)) {
        const talla = (U * 0.375) / 1.72;
        lider = { x: W * foco, y: arriba + U * (FILAS[2].y + 0.022), s: lamina(quien, Math.round(talla), 0), talla };
      }
      previas = hechas; // las que ya nadie usa, fuera
    }

    // El suelo de la primera fila se apoya en el borde superior del panel de mando. En el móvil el texto va debajo: con una entrada larga, el título taparía las caras.
    const suelo = (r) => cfg.mando ? cfg.mando.getBoundingClientRect().top - r.top + 6 : Math.min(r.height * cfg.suelo, cfg.titulo && r.width < 760 ? cfg.titulo.getBoundingClientRect().top - r.top + 235 : Infinity);
    // En el móvil la escena se encoge para dejar el texto encima, sobre fondo oscuro.
    const altura = (r, f) => Math.max((suelo(r) / FILAS[3].y) * (r.width < 760 && !cfg.sinTexto ? 0.74 : 1), (r.width * Math.max(f, 1 - f) * 2) / PROPORCION);
    // En un móvil y en una pantalla normal las figuras miden menos de la mitad que su render: basta la mediana, que pesa la mitad
    const basta = (r = caja.getBoundingClientRect()) => r.width < 760 || altura(r, cfg.foco) * Math.min(devicePixelRatio || 1, tope) <= 1100;
    let mediana = basta();

    function medir() {
      const r = caja.getBoundingClientRect();
      if (!r.width || !r.height || !listo) return;
      if (mediana && !basta(r)) {
        mediana = false;
        for (const n in img) if (n !== "llama") cargar(n, true).then(() => { crear(); pedir(); });
      }
      dpr = Math.min(devicePixelRatio || 1, tope);
      foco = r.width < 760 ? 0.5 : cfg.foco;
      caja.style.setProperty("--foco", foco * 100 + "%");
      const alto = altura(r, foco), tapa = suelo(r) - alto * FILAS[3].y;
      for (const n of [nave, brasas]) Object.assign(n.style, { height: alto + "px", width: alto * PROPORCION + "px", top: tapa + "px", left: r.width * foco - (alto * PROPORCION) / 2 + "px" });
      const F = Math.min(1, (tapa + alto) / r.height);
      caja.style.setProperty("--fin", F * 100 + "%");
      borde = cfg.mando ? [F - 0.24, F - 0.02] : [1 - 110 / r.height, 1];
      if (fin[0] < 1) fondo.fundir(...fin = borde);
      fondo?.medir({ x: r.width * foco - (alto * PROPORCION) / 2, y: tapa, ancho: alto * PROPORCION, alto });
      W = r.width * dpr; H = r.height * dpr; U = alto * dpr; arriba = tapa * dpr;
      tropaL.width = W; tropaL.height = H;
      frenteL.width = Math.max(2, r.width * 0.4); frenteL.height = Math.max(2, r.height * 0.4);
      crear();
    }

    const suave = (t) => 1 - Math.pow(1 - t, 3);
    const luz = (l, x, y, r, a = 1) => { if (a <= 0) return; c.globalAlpha = Math.min(1, a); c.drawImage(l, x - r, y - r, r * 2, r * 2); };
    const punto = (s, [x, y]) => [(x - s.m.pie[0][0]) * s.w, (y - s.m.pie[0][1]) * s.h];
    const temblor = (t, f) => 0.86 + Math.sin(t * 11 + f * 5) * 0.06 + Math.sin(t * 23.7 + f * 11) * 0.05;

    /* Llama renderizada en volumen: una tira de fotogramas en bucle. */
    function llama(x, y, alto, t, fase, a = 1, tira = img.llama) {
      const L = D.llama;
      if (!tira) return;
      const k = Math.floor((t * 22 + fase * 7) % L.n), w = (alto * L.w) / L.h;
      c.globalAlpha = a;
      c.drawImage(tira, k * L.w, 0, L.w, L.h, x - w / 2, y - alto * 0.93, w, alto);
    }
    // La misma llama con la luz de su familia, para la tropa que aún no tiene cuerpo.
    function teñida(tira, color) {
      const l = Object.assign(document.createElement("canvas"), { width: tira.width, height: tira.height }), g = l.getContext("2d");
      for (const [modo, que] of [["source-over", tira], ["color", null], ["destination-in", tira]]) {
        g.globalCompositeOperation = modo;
        if (que) g.drawImage(que, 0, 0); else { g.fillStyle = color; g.fillRect(0, 0, l.width, l.height); }
      }
      return l;
    }
    function pintarAlma(f, t, e) {
      const alto = f.talla * 1.05 * e, y = f.y - f.talla * (0.34 + Math.sin(t * 1.3 + f.fase) * 0.05) * e, pulso = temblor(t, f.fase), suya = llamaDe(familia(f.tipo));
      c.save();
      c.globalCompositeOperation = "lighter";
      c.save();
      c.translate(f.x, f.y);
      c.scale(1, 0.2);
      luz(suya.luz, 0, 0, f.talla * 0.7, 0.55 * e * pulso);
      c.restore();
      luz(suya.luz, f.x, y - alto * 0.3, f.talla * 0.8, 0.42 * e * pulso);
      llama(f.x, y, alto, t * 0.75, f.fase, e, suya.tira);
      luz(suya.luz, f.x, y - alto * 0.16, f.talla * 0.24, 0.9 * e * pulso);
      c.restore();
    }
    function cuerpo(s, a, calor) {
      const x = -s.m.pie[0][0] * s.w, y = -s.m.pie[0][1] * s.h;
      c.globalCompositeOperation = "source-over";
      c.globalAlpha = a;
      c.drawImage(s.frio, x, y);
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = Math.min(1, a * calor);
      c.drawImage(s.fuego, x, y);
    }
    // Reflejo en las losas mojadas y sombra de apoyo
    function apoyo(f, e, calor) {
      if (f.tipo === "enjambre") return; // va por el aire
      const s = f.s;
      c.save();
      c.globalCompositeOperation = "source-over";
      c.translate(f.x, f.y);
      c.scale(1, 0.17);
      luz(LUZ.sombra, 0, 0, f.talla * (ANCHOS.includes(f.tipo) ? 1 : 0.62), 0.85 * e);
      c.restore();
      if (f.fila < 2) return;
      c.save();
      c.beginPath();
      c.rect(-W, f.y, 3 * W, f.talla * 0.75); // de sobra por los lados: la cámara lo mueve
      c.clip();
      c.translate(f.x, f.y);
      c.scale(f.voltea ? -1 : 1, -0.62);
      cuerpo(s, 0.16 * e, calor * 1.5);
      c.restore();
    }

    function pintarLider(t) {
      const { x, y, s, talla } = lider, propia = llamaDe(LIDERES[quien] ?? "alma").luz, pulso = 0.84 + Math.sin(t * 1.7) * 0.12 + Math.sin(t * 5.3) * 0.04;
      apoyo({ s, x, y, talla, fila: 3, voltea: false }, 1, 0.9);
      c.save();
      c.translate(x, y);
      const [fx, fy] = punto(s, s.m.fuego[0]), [mx, my] = punto(s, (s.m.mano ?? s.m.fuego)[0]);
      c.globalCompositeOperation = "lighter";
      luz(propia, fx, fy, talla * 1.15, 0.5 * pulso);
      cuerpo(s, 1, pulso * 1.05);
      luz(propia, fx, fy, talla * 0.5, 0.42 * pulso);
      luz(propia, mx, my, talla * 0.34, 0.85 * pulso);
      for (let k = 0; k < 9; k++) { const p = (t * 0.45 + k / 9) % 1, g = t * 1.6 + k * 0.7; luz(propia, mx + Math.sin(g) * talla * 0.13 * (1 - p), my - p * talla * 0.5, talla * 0.035 * (1 - p), Math.sin(p * Math.PI)); }
      for (const o of [...s.m.ojos, ...(s.m.cetro ?? [])]) { const [ox, oy] = punto(s, o); luz(propia, ox, oy, talla * 0.05, pulso); }
      c.restore();
      c.globalCompositeOperation = "source-over";
    }

    function pintarFigura(f, t) {
      const e = suave(f.t), s = f.s, fuego = temblor(t, f.fase);
      if (!s) { pintarAlma(f, t, e); return; }
      if (f.vuelo) {
        const px = (u) => f.x + Math.sin(u * 0.7 + f.fase) * f.talla * 0.16, py = (u) => f.y - f.vuelo * e + Math.sin(u * 1.3 + f.fase * 2) * f.talla * 0.07;
        const x = px(t), y = py(t), g = f.talla * 0.34;
        c.globalCompositeOperation = "lighter";
        luz(LUZ.halo, x, y - g * 0.5, g * 2.4, e * 0.8 * fuego);
        llama(x, y - g * 0.05, g * 2.1, t, f.fase, e * 0.95);
        c.save();
        c.translate(x, y);
        c.scale(f.voltea ? -1 : 1, 1);
        c.rotate(Math.sin(t * 0.9 + f.fase) * 0.08);
        cuerpo(s, e, fuego * 1.1);
        for (const o of s.m.ojos) { const [ox, oy] = punto(s, o); luz(LUZ.ojo, ox, oy, g * 0.17, e); }
        c.restore();
        c.globalCompositeOperation = "lighter";
        llama(x, y - g * 0.62, g * 1.15, t * 1.1, f.fase + 0.4, e * 0.55);
        return;
      }
      const alto = Math.max(s.h, f.talla * (f.tipo === "constructos" ? 1.5 : f.tipo === "sabuesos" ? 1.3 : 1.75));
      // Los demás salen de la losa. Las que vuelan bajan del aire y se quedan meciéndose.
      const hunde = f.alza ? (e - 1) * alto * 0.8 - f.alza - Math.sin(t * 1.9 + f.fase) * f.talla * 0.035 : (1 - e) * alto * 1.1, tiembla = f.t < 1 && !f.alza ? Math.sin(t * 46 + f.fase) * f.talla * 0.012 : 0, propio = f.tipo !== "fondo";
      const color = colores[f.tipo];
      const calor = color ? .83+.14*Math.sin(t*2+f.fase) : propio ? fuego : 0.35 * vida * fuego;
      apoyo(f, e * e, calor);
      c.save();
      c.beginPath();
      c.rect(-W, 0, 3 * W, f.y + f.talla * 0.09);
      c.clip();
      c.translate(f.x + tiembla, f.y + hunde);
      c.transform(f.voltea ? -1 : 1, 0, quieto.matches ? 0 : Math.sin(t * 1.1 + f.fase) * 0.008, 1, 0, 0);
      if (f.tipo === "sabuesos") {
        // Arde por detrás del pelaje: las lenguas asoman por la silueta del lomo y en la punta de la cola
        c.globalCompositeOperation = "lighter";
        s.m.lomo.forEach((p, k) => {
          const [lx, ly] = punto(s, p);
          llama(lx, ly + f.talla * 0.03, f.talla * [0.42, 0.5, 0.4, 0.26][k], t * (1 + k * 0.07), f.fase + k * 0.31, [0.75, 0.9, 0.8, 0.7][k] * e);
        });
      }
      cuerpo(s, f.alza ? e : 1, calor);
      if (color) {
        const [x,y] = punto(s, [0,0]);
        iluminar(c, s.modelo, color, t+f.fase, x, y, s.w, s.h, e);
        c.restore();
        return;
      }
      if (propio) {
        const [x, y] = punto(s, s.m.fuego[0]);
        if (f.tipo === "piromanos") {
          luz(LUZ.halo, x, y, f.talla * 0.85, 0.85 * e * fuego);
          llama(x, y + f.talla * 0.05, f.talla * 0.52, t, f.fase, e);
        } else if (f.tipo === "sabuesos") {
          luz(LUZ.halo, x, y, f.talla * 0.5, 0.8 * e * fuego);
        } else luz(LUZ.halo, x, y, f.talla * 0.42, 0.7 * e * fuego);
      }
      const abre = propio ? Math.max(0, (f.t - 0.6) / 0.4) : 0.5 * vida;
      for (const o of s.m.ojos) { const [ox, oy] = punto(s, o); luz(LUZ.ojo, ox, oy, f.talla * (f.tipo === "piromanos" || !propio ? 0.036 : 0.05), abre * (0.85 + Math.sin(t * 3 + f.fase) * 0.15)); }
      c.restore();
      // La losa se abre: brasas y chispas mientras sube
      if (propio && f.t < 1) {
        c.globalCompositeOperation = "lighter";
        const k = Math.sin(f.t * Math.PI);
        c.save(); c.translate(f.x, f.y); c.scale(1, 0.2); luz(LUZ.halo, 0, 0, f.talla * 0.95, k * 2); c.restore();
        for (let j = 0; j < 12; j++) { const p = (f.t * 1.6 + j * 0.137) % 1; luz(LUZ.brasa, f.x + (((j * 0.618) % 1) - 0.5) * f.talla * 0.9, f.y - p * f.talla * (0.25 + ((j * 0.37) % 0.6)), f.talla * 0.022, k * (1 - p)); }
      }
    }

    /* Cada fila está a unos metros de la cámara: 2,6 entre lo que ocupa un cuerpo de 1,75 m. Con eso se mueve como la nave. */
    function situar(fila) {
      if (!hondo) return;
      const i = Math.floor(fila), h = FILAS[i].h + (fila - i) * ((FILAS[i + 1]?.h ?? 0) - FILAS[i].h), lejos = 2.601 / h, { x, y, z } = fondo.camara, k = lejos / (lejos - z), m = U / 1.68214 / (lejos - z);
      const ox = W * foco, oy = arriba + U * HORIZONTE;
      c.setTransform(k, 0, 0, k, ox - ox * k - x * m * PROPORCION, oy - oy * k + y * m * PROPORCION);
    }

    function pintar(ahora) {
      pedido = 0;
      if (!quieto.matches && !toca(ahora, previo, inquieto)) return pedir();
      const tardo = ahora - previo, dt = Math.max(0, Math.min(0.05, tardo / 1000)), t = quieto.matches ? 4 : Math.max(0, ahora - t0) / 1000;
      // Si el equipo va justo, baja la resolución, hasta tres veces, en lugar de ir a tirones.
      if (tope > 0.7 && tardo > 45 && tardo < 400) { if (++lentos > 25) { lentos = 0; tope = Math.max(0.7, dpr * 0.7); medir(); } } else if (lentos) lentos--;
      previo = ahora;
      let mias = 0, pesos = 0;
      inquieto = false;
      for (const f of figuras) {
        const meta = f.tipo === "fondo" ? 1 : f.i < cuenta[f.tipo] ? 1 : 0;
        if (f.espera > 0) { f.espera -= dt; inquieto = true; }
        else if (f.t !== meta) {
          const paso = quieto.matches ? 1 : dt / (meta ? 1.15 : 0.55);
          f.t = meta ? Math.min(1, f.t + paso) : Math.max(0, f.t - paso);
          inquieto = true;
        }
        if (f.tipo !== "fondo" && (hondo || (f.s && !colores[f.tipo]))) { const p = f.tipo === "piromanos" ? 2 : 1; mias += f.t * p; pesos += p; }
      }
      const meta = pesos ? Math.pow(mias / pesos, 0.7) : 0;
      vida += (meta - vida) * (quieto.matches ? 1 : Math.min(1, dt * 2.4));
      // Ya se ve la escena: cada lienzo pasa a fundirse solo. Véase Escena.fundir
      if (hondo && fin[0] > 1 && ahora - t0 > 1300 && !quieto.matches) fondo.fundir(...fin = borde);
      hondo ? fondo.pintar(t, vida * 1.15) : (brasas.style.opacity = (vida * 1.15 * temblor(t, 0)).toFixed(3));
      if (frente) frente(t, vida, foco, 1 - (arriba + U * 0.72) / H, fin);

      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = "source-over";
      c.globalAlpha = 1;
      c.clearRect(0, 0, W, H);
      let hecho = !lider;
      for (const f of figuras) {
        if (!hecho && f.fila === 3) { situar(2.4); pintarLider(t); hecho = true; }
        if (f.t > 0) { situar(f.fila); pintarFigura(f, t); }
      }
      if (!hecho) { situar(2.4); pintarLider(t); }
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = "lighter";
      for (const p of chispas) {
        const k = (t * 0.05 * p.v + p.s) % 1, x = ((p.x + Math.sin(t * 0.3 + p.a * 9) * 0.02) % 1) * W, y = H * (0.86 - k * 0.8);
        luz(LUZ.brasa, x, y, dpr * (1.4 + p.a * 2.8), Math.sin(k * Math.PI) * 0.9 * vida);
      }
      c.globalCompositeOperation = "source-over";
      c.soltar?.(fin);
      if ((!quieto.matches || inquieto) && visible) pedir();
    }
    const pedir = () => { if (!pedido && listo) pedido = requestAnimationFrame(pintar); };

    // Si falta un render, la escena sale con los demás en lugar de quedarse a oscuras.
    const cargar = async (n, otra) => { if (otra || !img[n]) img[n] = await imagen(n, mediana && n !== "llama"); };
    // tropas: [tipo, cuántos]. De quien va solo basta una pose: las otras no llegarían a verse.
    const traer = async (plan) => {
      const tropas = plan.map(([k]) => k), pedidos = [...(quien ? [quien] : []), ...plan.flatMap(([k, n]) => (MODELOS[k] ?? []).slice(0, n))];
      await Promise.allSettled([...(tropas.some(arde) ? [cargar("llama")] : []), ...pedidos.map((n) => Promise.all([cargar(n + "_f"), cargar(n + "_h")]))]);
      if (img.llama) for (const k of tropas) if (!MODELOS[k]) { const f = familia(k); llamaDe(f).tira ??= teñida(img.llama, paleta.getPropertyValue("--" + f).trim()); }
    };
    const primera = Promise.all([traer(Object.entries(sitios).map(([k, s]) => [k, s.length])), frente?.lista, c.lista]).then(() => {
      listo = true;
      t0 = previo = performance.now();
      medir();
      caja.classList.add("lista");
      pedir();
    });

    let espera;
    new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(() => { medir(); pedir(); }, 120); }).observe(caja);
    let enPantalla = true;
    const ver = () => { visible = enPantalla && !document.hidden; if (visible) { previo = performance.now(); pedir(); } };
    new IntersectionObserver((avisos) => { enPantalla = avisos.at(-1).isIntersecting; ver(); }).observe(caja);
    document.addEventListener("visibilitychange", ver);
    quieto.addEventListener("change",ver);

    return {
      /* Cambia de ejército: el que está en pie se hunde y sube el nuevo. Devuelve false si por medio se ha pedido otro. */
      async formar(plan, nuevoLider = quien) {
        const turno = ++vez, antesLider = quien, enPie = figuras.some((f) => f.tipo !== "fondo" && f.t > 0);
        for (const k in cuenta) cuenta[k] = 0;
        pedir();
        // El modelo que aún no existe no deja la escena sin nadie: se queda quien estaba.
        quien = D[nuevoLider] ? nuevoLider : antesLider;
        await Promise.all([primera, traer(plan), enPie && !quieto.matches && new Promise((bien) => setTimeout(bien, 560))]);
        if (turno !== vez) return false;
        sitios = repartir(plan, cfg.libre);
        for (const k in cuenta) delete cuenta[k];
        for (const k in sitios) cuenta[k] = 0;
        figuras = figuras.filter((f) => f.tipo === "fondo");
        crear();
        teñir();
        pedir();
        return true;
      },
      poner(nueva, escalonado = 0.06) {
        for (const k in nueva) {
          const antes = cuenta[k];
          cuenta[k] = Math.min(nueva[k], sitios[k].length);
          for (const f of figuras) if (f.tipo === k && f.i >= antes && f.i < cuenta[k] && !quieto.matches) f.espera = (f.i - antes) * escalonado;
        }
        pedir();
      },
    };
  }

  window.Legion = { montar, imagen, iluminar };

  /* La entrada de una clase: su figura delante de la nave y su tropa detrás, ya en pie. */
  for (const u of document.querySelectorAll(".umbral[data-lider]")) {
    const grupo = GRUPOS[u.dataset.lider], tropa = grupo ? Object.entries(grupo).map(([k, s]) => [k, s.length]) : (u.dataset.tropa ?? "").split(",").filter(Boolean).map((x) => x.split(":")).map(([k, n]) => [k, +n]);
    const escena = montar(u.querySelector(".escena-fondo"), { foco: grupo ? 0.73 : 0.7, libre: -0.2, suelo: 0.94, titulo: u.querySelector("h1"), sinTexto: true, lider: D[u.dataset.lider] ? u.dataset.lider : null, ...(grupo ? { sitios: grupo } : { plan: tropa }) });
    setTimeout(() => escena.poner(Object.fromEntries(tropa)), 350);
  }
})();
