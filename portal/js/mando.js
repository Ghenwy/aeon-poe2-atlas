/* Panel de mando: elige ejército, reparte su Espíritu y mueve la escena. */
(() => {
  const { TROPAS, ETAPAS, enEscena, enRetrato, nombre, clase, lista, repartir, filasDe, orden, plan, enPie, manda, medidas } = Ejercito;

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
    new IntersectionObserver((avisos) => { visible = avisos.at(-1).isIntersecting; if (visible) pedir(); }).observe(caja);
    return (v) => { meta = v; pedir(); };
  }

  /* ids: ejércitos entre los que se elige. alCambiar(ejercito, id) avisa a la página. */
  function montar(escena, { ids, inicial = ids[0], alCambiar = () => {} }) {
    const $ = (id) => document.getElementById(id);
    const llenarOrbe = orbe($("orbe")), barra = $("espiritu"), caja = document.querySelector(".tropas"), fuera = new Set();
    let id = inicial, etapa = "final", lleno = false, listo = true;

    const etapas = ETAPAS.map(([e, texto]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = texto;
      b.onclick = () => {
        const antes = cabeza();
        etapa = e;
        listo &&= cabeza() === antes;
        tarjetas();
        llenar();
        if (!listo) formar();
      };
      $("etapas").append(b);
      return b;
    });

    // La figura que encabeza la etapa. Si cambia, la escena se forma otra vez con esa tropa delante.
    const cabeza = () => plan(ATLAS.builds[id], etapa)[0][0];
    async function formar() {
      listo = false;
      if (!(await escena.formar(plan(ATLAS.builds[id], etapa), manda(ATLAS.builds[id])))) return;
      listo = true;
      pintar();
    }

    function tarjetas() {
      $("medidas").innerHTML = medidas(ATLAS.builds[id]);
      caja.replaceChildren(...orden(ATLAS.builds[id], etapa).tarjetas.map((t) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = TROPAS[t].lamina ? "tropa-b" : "tropa-b sin-lamina";
        b.dataset.t = t;
        b.style.setProperty("--f", `var(--${TROPAS[t].luz})`);
        if (TROPAS[t].lamina) b.style.setProperty("--retrato", `url(../img/legion/retrato-${enRetrato(t)}.webp)`);
        b.innerHTML = "<b></b><span></span>";
        b.onclick = () => { fuera.has(t) ? fuera.delete(t) : fuera.add(t); pintar(); };
        return b;
      }));
    }

    function pintar() {
      const ej = ATLAS.builds[id], filas = filasDe(ej, etapa), espiritu = +barra.value, { uds, libre } = repartir(filas, espiritu, fuera);
      barra.style.setProperty("--p", (espiritu / barra.max) * 100 + "%");
      $("espiritu-v").textContent = espiritu;
      llenarOrbe(espiritu / barra.max);
      etapas.forEach((b, i) => b.setAttribute("aria-pressed", ETAPAS[i][0] === etapa));
      const vistas = [...caja.children].map((b) => {
        const t = b.dataset.t, n = uds[t] ?? 0;
        b.setAttribute("aria-pressed", !fuera.has(t));
        b.children[0].textContent = n;
        b.children[1].textContent = nombre(t, n);
        return t;
      });
      const demas = filas.filter((f) => !vistas.includes(f.t) && uds[f.t]), ultima = filas.find((f) => f.n === "resto");
      const contigo = filas.reduce((s, f) => s + (f.t === "osamenta" ? 0 : uds[f.t]), 0);
      $("total").textContent = `${clase(ej)}, ${contigo} ${contigo === 1 ? "esbirro" : "esbirros"} contigo`;
      $("mando-nota").textContent = [
        demas.length && (demas.length === 1 && uds[demas[0].t] === 1 ? "También va " : "También van ") + lista(demas.map((f) => uds[f.t] + " " + nombre(f.t, uds[f.t]))) + ".",
        ultima && !fuera.has(ultima.t) && `${ultima.coste - libre === 1 ? "Falta" : "Faltan"} ${ultima.coste - libre} de Espíritu para ${(uds[ultima.t] ? ["otro", "otra"] : ["el primer", "la primera"])[+!!TROPAS[ultima.t].fem]} ${nombre(ultima.t, 1)}.`,
        filas.some((f) => uds[f.t] && !TROPAS[f.t].lamina) && "Las llamas sueltas son tropas sin modelar todavía.",
      ].filter(Boolean).join(" ");
      if (listo) escena.poner(enPie(ej, uds));
    }
    const llenar = () => { lleno = true; barra.value = ATLAS.builds[id].ejercito[etapa].espiritu; pintar(); };

    function elegir(nuevo) {
      id = nuevo;
      fuera.clear();
      listo = false;
      tarjetas();
      lleno ? llenar() : pintar();
      alCambiar(ATLAS.builds[id], id);
      formar();
    }
    document.querySelectorAll("[data-paso]").forEach((b) => (b.onclick = () => elegir(ids[(ids.indexOf(id) + +b.dataset.paso + ids.length) % ids.length])));

    barra.oninput = pintar;
    tarjetas();
    pintar();
    alCambiar(ATLAS.builds[id], id);
    return { llenar };
  }

  window.Mando = { montar };
})();
