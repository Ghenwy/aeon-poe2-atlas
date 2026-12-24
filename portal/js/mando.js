/* Panel de mando: reparte el Espíritu y mueve la escena. Lo usan la portada y la página de build. */
(() => {
  const TROPAS = [
    { id: "piromanos", uno: "pirómano", varios: "pirómanos", color: "var(--brasa)" },
    { id: "espiritus", uno: "espíritu", varios: "espíritus", color: "var(--brasa)", tope: 10 },
    { id: "constructos", uno: "constructo", varios: "constructos", color: "var(--hueso)", tope: 14 },
    { id: "sabuesos", uno: "sabueso", varios: "sabuesos", color: "var(--demonio)", tope: 3 },
  ];

  /* El coste se divide entre 1 + eficiencia y se redondea hacia arriba, el caso prudente. */
  function calcular({ espiritu, coste, reserva, eficiencia = 0, conEspiritus }) {
    const real = (n) => Math.ceil((100 * n) / (100 + eficiencia));
    const activa = conEspiritus && espiritu >= real(reserva);
    const libre = espiritu - (activa ? real(reserva) : 0);
    const cuestan = real(coste), n = Math.floor(libre / cuestan);
    return { piromanos: n, activa, cuestan, falta: cuestan * (n + 1) - libre };
  }

  /* El orbe: un líquido que sube con el Espíritu. Sin WebGL queda un degradado con el mismo nivel. */
  const LIQUIDO = `
precision mediump float; uniform float uT,uN,uQ;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.1+7.;a*=.5;}return s;}
void main(){vec2 p=gl_FragCoord.xy/220.*2.-1.;float r=length(p);if(r>1.){gl_FragColor=vec4(0.);return;}
 float z=sqrt(1.-r*r);vec2 q=p*(1.15-.35*z);
 float ola=uN*2.-1.+sin(p.x*4.+uT*1.7)*.022*uQ+sin(p.x*9.-uT*2.3)*.012*uQ;
 float dentro=smoothstep(.012,-.012,p.y-ola);
 float w=fbm(q*2.4+vec2(fbm(q*2.+uT*.12)*1.8,-uT*.16)),v=fbm(q*4.5-vec2(uT*.1,w*2.));
 vec3 c=mix(vec3(.005,.07,.07),vec3(.06,.55,.47),smoothstep(.25,.75,w));c+=vec3(.55,1.,.86)*pow(smoothstep(.45,.95,v+w*.35),2.)*.9;
 c*=.35+.75*z;c+=vec3(.5,1.,.88)*exp(-abs(p.y-ola)*34.)*.75*dentro;
 vec3 vacio=vec3(.012,.022,.022)+vec3(.03,.05,.05)*pow(1.-z,2.);
 vec3 k=mix(vacio,c,dentro);
 k+=vec3(.75,.95,.95)*.55*smoothstep(.34,.0,length((p-vec2(-.36,.5))*vec2(1.,1.7)));k+=vec3(.2,.5,.46)*pow(1.-z,3.)*.5;
 k*=smoothstep(1.,.93,r);gl_FragColor=vec4(k,1.);}`;
  function orbe(caja) {
    const lienzo = caja.querySelector("canvas"), gl = lienzo.getContext("webgl", { premultipliedAlpha: false }), quieto = matchMedia("(prefers-reduced-motion: reduce)");
    let nivel = 0, meta = 0, visible = true, pedido = 0, antes = 0;
    if (!gl) return (v) => caja.style.setProperty("--nivel", v * 100 + "%");
    const pr = gl.createProgram();
    for (const [tipo, texto] of [[gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"], [gl.FRAGMENT_SHADER, LIQUIDO]]) {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, texto);
      gl.compileShader(s);
      gl.attachShader(pr, s);
    }
    gl.linkProgram(pr);
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, "a"), u = (k) => gl.getUniformLocation(pr, k), uT = u("uT"), uN = u("uN"), uQ = u("uQ");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    caja.classList.add("vivo");
    function pintar(t) {
      pedido = 0;
      const dt = Math.min(0.1, (t - antes) / 1000);
      antes = t;
      nivel = quieto.matches ? meta : nivel + (meta - nivel) * Math.min(1, dt * 3.2);
      gl.uniform1f(uT, quieto.matches ? 3 : t / 1000);
      gl.uniform1f(uN, nivel);
      gl.uniform1f(uQ, 1 + Math.min(3, Math.abs(meta - nivel) * 14));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (visible && !quieto.matches) pedir();
    }
    const pedir = () => { if (!pedido) pedido = requestAnimationFrame(pintar); };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) pedir(); }).observe(caja);
    return (v) => { meta = v; pedir(); };
  }

  function montar(escena, { coste, reserva, eficiencia = () => 0, inicio = 230, nota }) {
    const $ = (id) => document.getElementById(id);
    const llenarOrbe = orbe($("orbe"));
    const barra = $("espiritu"), caja = document.querySelector(".tropas"), activas = new Set(TROPAS.map((t) => t.id));
    const botones = TROPAS.map((t) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tropa-b";
      b.style.setProperty("--f", t.color);
      b.style.setProperty("--retrato", `url(../img/legion/retrato-${t.id}.webp)`);
      b.innerHTML = "<b></b><span></span>";
      b.onclick = () => { activas.has(t.id) ? activas.delete(t.id) : activas.add(t.id); pintar(); };
      caja.append(b);
      return b;
    });
    function pintar() {
      const espiritu = +barra.value, r = calcular({ espiritu, coste, reserva, eficiencia: eficiencia(), conEspiritus: activas.has("espiritus") });
      barra.style.setProperty("--p", (espiritu / barra.max) * 100 + "%");
      $("espiritu-v").textContent = espiritu;
      llenarOrbe(espiritu / barra.max);
      const cuenta = {};
      TROPAS.forEach((t, i) => {
        let n = t.id === "piromanos" ? r.piromanos : t.tope;
        if (!activas.has(t.id) || (t.id === "espiritus" && !r.activa)) n = 0;
        cuenta[t.id] = n;
        botones[i].setAttribute("aria-pressed", activas.has(t.id));
        botones[i].children[0].textContent = n;
        botones[i].children[1].textContent = n === 1 ? t.uno : t.varios;
      });
      const total = Object.values(cuenta).reduce((a, b) => a + b, 0);
      $("mando-nota").textContent = nota({ ...r, total });
      escena.poner(cuenta);
    }
    barra.oninput = pintar;
    pintar();
    return { pintar, llenar() { barra.value = inicio; pintar(); } };
  }

  window.Mando = { montar, calcular };
})();
