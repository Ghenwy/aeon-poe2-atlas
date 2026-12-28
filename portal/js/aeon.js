/* AEON. Lo que se mueve en todas las páginas: el muro con relieve y luz, la cabecera que acompaña y la espina.
   Se enlaza al final de la página, después de css/aeon.css:
     <script src="../portal/js/aeon.js"></script>
   Sin este archivo la página se ve y se usa igual, con el muro quieto.

   Tres niveles de luz, que el jugador cambia en la cabecera y se recuerdan en su navegador:
     plenas    el muro responde al ratón, hay polvo, bruma y sombras
     suaves    la misma luz, quieta. Es lo que se usa si el sistema pide menos movimiento
     apagadas  sin WebGL. Es lo que lleva todo lo que va encima del juego: el visor, el panel compacto y los precios
   De fábrica van plenas en todas partes. Aeon.calma(true) las apaga mientras haga falta sin tocar lo que eligió el jugador.

   En el HTML:
     data-luz="bestia"          tiñe la página o el bloque con la luz de esa familia
     data-foco                  la pieza alumbra el muro con su luz (--f o --luz) mientras se ve
     data-espina en <main>      un índice con sus h2 y con los h3 que titulan un bloque con id. En pantallas anchas va al lado;
                                en las demás, detrás de un botón abajo que dice en qué parte estás
     data-abre-todo             en un botón oculto: abre o cierra de una vez los temas (.tema) de su bloque [data-temas]
     data-reposo="sin-foco"     en <html>: la luz se queda quieta mientras la ventana no tiene el foco. Es lo que lleva la
                                aplicación de escritorio, para que el juego tenga la gráfica entera
     data-muro="no"             sin muro, para una página con su propio fondo, como el árbol del optimizador */
(() => {
  const raiz = document.documentElement, RUTA = new URL("..", document.currentScript.src).href;
  const reducido = matchMedia("(prefers-reduced-motion: reduce)"), NIVELES = ["plenas", "suaves", "apagadas"], CLAVE = "aeon-luces";
  raiz.classList.add("viva");

  /* ---------- Niveles de luz ---------- */
  const avisos = new EventTarget();
  const leer = () => { try { return localStorage.getItem(CLAVE); } catch { return null; } };
  let elegido = [leer(), raiz.dataset.luces].find((n) => NIVELES.includes(n)) ?? "plenas", forzado = null, calma = false, tregua = 20000;
  const nivel = () => calma ? "apagadas" : forzado ?? (elegido === "plenas" && reducido.matches ? "suaves" : elegido);
  /* Se usa como un matchMedia: .matches es verdad cuando no hay que mover nada. */
  const quieto = {
    get matches() { return nivel() !== "plenas"; },
    addEventListener: (_, f) => avisos.addEventListener("luces", f),
  };
  function aplicar() {
    raiz.dataset.luces = nivel();
    avisos.dispatchEvent(new Event("luces"));
  }
  // Si el equipo va justo, la luz se queda quieta un rato y lo vuelve a intentar, cada vez más tarde: puede que solo fuera el juego cargando.
  function descansar() {
    forzado = "suaves";
    aplicar();
    setTimeout(() => { if (forzado) { forzado = null; aplicar(); } }, tregua);
    tregua = Math.min(tregua * 3, 600000);
  }
  const ausente = () => raiz.dataset.reposo === "sin-foco" && !document.hasFocus();
  raiz.dataset.luces = nivel();
  reducido.addEventListener("change", aplicar);

  /* ---------- Cabecera ---------- */
  const cabecera = document.querySelector(".cabecera");
  if (cabecera) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "luces";
    b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.500c.6 3.600 5 5.700 5 10.300a5 5 0 0 1-10 0c0-2 1-3.200 1.900-4.300.4 1.300 1 1.900 1.700 2.200-.3-3 .1-5.800 1.400-8.200z"/><path d="M8.500 21.500h7"/></svg>`;
    const pinta = () => {
      const n = nivel();
      b.dataset.nivel = n;
      b.title = `Luces ${n}. Pulsa para cambiarlas`;
      b.setAttribute("aria-label", b.title);
    };
    b.onclick = () => {
      const n = nivel();
      forzado = null;
      elegido = NIVELES[(NIVELES.indexOf(n) + 1) % NIVELES.length];
      // Quien pide menos movimiento en su sistema solo alterna entre quietas y apagadas.
      if (elegido === "plenas" && reducido.matches) elegido = "suaves";
      try { localStorage.setItem(CLAVE, elegido); } catch { /* sin almacenamiento vale solo para esta página */ }
      aplicar();
    };
    avisos.addEventListener("luces", pinta);
    pinta();
    cabecera.append(b);
    const baja = () => raiz.classList.toggle("bajando", scrollY > 60);
    addEventListener("scroll", baja, { passive: true });
    baja();
  }

  /* ---------- Temas: lo largo, plegado ---------- */
  // Quien llega con un enlace a algo plegado tiene que verlo. Algunos navegadores lo abren solos; los demás no hacen nada
  const destapa = (e) => { for (let d = e?.closest("details"); d; d = d.parentElement.closest("details")) d.open = true; };
  const llegar = () => {
    const meta = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!meta || !meta.closest(".tema")) return;
    destapa(meta);
    // En una guía baja guias/web/guia.js, que antes tiene que enseñar su ejército
    if (!document.querySelector(".build")) meta.scrollIntoView({ behavior: "instant" });
  };
  addEventListener("hashchange", llegar);
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", llegar) : llegar();
  for (const boton of document.querySelectorAll("[data-abre-todo]")) {
    const temas = [...boton.closest("[data-temas]").querySelectorAll(".tema")], cerrados = () => temas.some((t) => !t.open);
    const decir = () => { boton.textContent = cerrados() ? "Abrir todo" : "Cerrar todo"; };
    boton.onclick = () => { const abrir = cerrados(); for (const t of temas) t.open = abrir; };
    for (const t of temas) t.addEventListener("toggle", decir);
    boton.hidden = temas.length < 3;
    decir();
  }

  /* ---------- Espina: el índice de las páginas largas ---------- */
  const cuerpo = document.querySelector("[data-espina]");
  if (cuerpo) {
    const lista = document.createElement("ol"), nav = document.createElement("nav"), boton = document.createElement("button");
    lista.className = "espina";
    lista.id = "espina";
    boton.type = "button";
    boton.className = "aqui";
    boton.setAttribute("aria-controls", "espina");
    let hitos = [];
    // El bloque con id al que da título, si es su primer título
    const bloque = (h) => { const caja = h.closest("[id]"); return caja && caja !== cuerpo && cuerpo.contains(caja) && caja.querySelector("h2,h3") === h ? caja : null; };
    const montar = () => {
      let suelto = 0;
      // De lo plegado solo cuenta el título de cada tema: lo de dentro se ve al abrirlo
      hitos = [...cuerpo.querySelectorAll("h2,h3")].filter((h) => h.offsetParent && !h.closest(".umbral,dialog") && (h.parentElement.matches(".tema>summary") || !h.closest("details")) && (h.tagName === "H2" || bloque(h)));
      lista.replaceChildren(...hitos.map((h) => {
        if (h.tagName === "H2") suelto++;
        const id = bloque(h)?.id ?? (h.id ||= "parte-" + suelto);
        const li = document.createElement("li"), a = document.createElement("a"), s = document.createElement("span");
        a.href = "#" + id;
        if (h.tagName === "H3") a.className = "menor";
        s.textContent = h.textContent;
        // En pantallas anchas el texto está escondido hasta pasar por encima, y un lector de pantalla tampoco lo ve: el enlace dice su nombre por sí mismo
        a.setAttribute("aria-label", h.textContent.trim());
        a.append(s);
        li.append(a);
        return li;
      }));
      nav.hidden = hitos.length < 3;
      marcar();
    };
    const marcar = () => {
      const linea = innerHeight * 0.42;
      let aqui = -1;
      hitos.forEach((h, i) => { if ((bloque(h) ?? h).getBoundingClientRect().top < linea) aqui = i; });
      [...lista.children].forEach((li, i) => {
        li.className = i < aqui ? "pasada" : "";
        i === aqui ? li.firstChild.setAttribute("aria-current", "true") : li.firstChild.removeAttribute("aria-current");
      });
      boton.textContent = hitos[aqui]?.textContent ?? "En esta página";
      // Arriba del todo taparía lo primero que se lee
      nav.classList.toggle("a-mano", aqui >= 0 && scrollY > innerHeight * 0.35);
    };
    const abrir = (si) => {
      nav.classList.toggle("abierta", si);
      boton.setAttribute("aria-expanded", si);
      if (si) lista.querySelector("[aria-current]")?.scrollIntoView({ block: "center", behavior: "instant" });
    };
    boton.onclick = () => abrir(!nav.classList.contains("abierta"));
    lista.addEventListener("click", (e) => { if (e.target.closest("a")) abrir(false); });
    addEventListener("pointerdown", (e) => { if (!nav.contains(e.target)) abrir(false); }, { passive: true });
    nav.addEventListener("keydown", (e) => { if (e.key === "Escape") { abrir(false); boton.focus(); } });
    nav.setAttribute("aria-label", "En esta página");
    nav.append(boton, lista);
    document.body.append(nav);
    abrir(false);
    addEventListener("scroll", marcar, { passive: true });
    addEventListener("hashchange", () => setTimeout(montar));
    addEventListener("resize", marcar);
    // Después de los demás programas de la página: el de las guías esconde las que no has elegido
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", montar) : montar();
  }

  /* ---------- Puntero compartido: lo siguen el muro y las escenas ---------- */
  const puntero = { x: innerWidth * 0.7, y: innerHeight * 0.34, dentro: false, visto: 0 };
  addEventListener("pointermove", (e) => { puntero.x = e.clientX; puntero.y = e.clientY; puntero.dentro = true; puntero.visto = performance.now(); }, { passive: true });
  raiz.addEventListener("pointerleave", () => { puntero.dentro = false; });
  /* Cuándo toca dibujar otra vez: 60 por segundo como mucho, también en pantallas de 144 o 240 Hz, y la mitad si nadie toca nada. */
  const toca = (ahora, antes, viva) => ahora - antes > (viva || ahora - puntero.visto < 1500 ? 13 : 30);

  /* ---------- WebGL2, lo justo ---------- */
  /* Al salir de la página se suelta la gráfica. El navegador guarda la página entera por si vuelves atrás, con unos 100 MB
     de gráfica cada una, y un móvil cierra la pestaña antes de llegar a cinco. Si vuelves, se carga otra vez. */
  const abiertos = [];
  addEventListener("pagehide", () => { for (const gl of abiertos) gl.getExtension("WEBGL_lose_context")?.loseContext(); });
  addEventListener("pageshow", (e) => { if (e.persisted && abiertos.length) location.reload(); });
  function lienzo(canvas, opciones) {
    // Sin gráfica de verdad, el navegador lo calcularía con el procesador: mejor la imagen fija.
    // Quieta, la escena se dibuja una sola vez y hay que guardar ese fotograma: Safari pierde el de una escena más alta que la pantalla, como la portada en el móvil
    const gl = canvas.getContext("webgl2", { antialias: false, depth: false, stencil: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true, preserveDrawingBuffer: quieto.matches, ...opciones });
    if (!gl) return null;
    abiertos.push(gl);
    /* La primera vez que alguien entra, la gráfica tarda en preparar un programa: más de medio segundo entre todos. Se le encarga y la página
       sigue. Hasta que se cumple lista no se puede usar, y u está vacío. Donde el navegador no sabe avisar, se espera como siempre. */
    const AVISA = gl.getExtension("KHR_parallel_shader_compile")?.COMPLETION_STATUS_KHR;
    const programa = (vs, fs, atributos = []) => {
      const p = gl.createProgram(), u = {}, partes = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([tipo, texto]) => {
        const s = gl.createShader(tipo);
        gl.shaderSource(s, "#version 300 es\nprecision highp float;precision highp int;\n" + texto);
        gl.compileShader(s);
        gl.attachShader(p, s);
        return s;
      });
      atributos.forEach((a, i) => gl.bindAttribLocation(p, i, a));
      gl.linkProgram(p);
      const lista = new Promise((bien) => {
        const mira = () => (AVISA && !gl.isContextLost() && !gl.getProgramParameter(p, AVISA) ? setTimeout(mira, 12) : bien());
        mira();
      }).then(() => {
        if (gl.isContextLost()) return;
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(partes.map((s) => gl.getShaderInfoLog(s)).join(" "));
        for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) {
          const n = gl.getActiveUniform(p, i).name.replace("[0]", "");
          u[n] = gl.getUniformLocation(p, n);
        }
      });
      return { p, u, lista };
    };
    const textura = (fuente, ancho, alto, { repite = false, mips = true } = {}) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      fuente ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fuente) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, ancho, alto, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      const borde = repite ? gl.REPEAT : gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, borde);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, borde);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      if (mips && fuente) gl.generateMipmap(gl.TEXTURE_2D);
      return t;
    };
    const pon = (unidad, t) => { gl.activeTexture(gl.TEXTURE0 + unidad); gl.bindTexture(gl.TEXTURE_2D, t); };
    return { gl, programa, textura, pon };
  }
  const TODO = "void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}"; // un triángulo que tapa la pantalla
  const color = (el, ...variables) => {
    const e = getComputedStyle(el);
    for (const v of variables) {
      const m = /^#([0-9a-f]{6})$/i.exec(e.getPropertyValue(v).trim());
      if (m) return [0, 2, 4].map((i) => (parseInt(m[1].slice(i, i + 2), 16) / 255) ** 2.2);
    }
    return [1, 0.33, 0.08];
  };

  window.Aeon = { RUTA, nivel, quieto, puntero, toca, lienzo, color, TODO, avisos, calma: (si) => { if (calma !== !!si) { calma = !!si; aplicar(); } } };

  /* ---------- El muro ---------- */
  // La piedra se calcula una vez al abrir y se guarda como textura: relieve, grietas y un ruido suave para la bruma.
  const PIEDRA = `
out vec4 o; uniform float uL;
float h(vec2 p,float P){p=mod(p,P);p=fract(p*vec2(.1031,.1030)+vec2(P*.013,P*.007));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*17.);}
vec2 h2(vec2 p,float P){return vec2(h(p,P),h(p+vec2(41.,17.),P));}
float n(vec2 p,float P){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i,P),h(i+vec2(1,0),P),f.x),mix(h(i+vec2(0,1),P),h(i+vec2(1,1),P),f.x),f.y);}
float fbm(vec2 u,float P,int k){float s=0.,a=.5;for(int i=0;i<k;i++){s+=a*n(u*P,P);P*=2.;a*=.5;u+=.137;}return s;}
float grieta(vec2 u){vec2 p=u*5.+(vec2(fbm(u,7.,5),fbm(u+.31,7.,5))-.5)*1.5,i=floor(p),f=fract(p),mg,mr;float md=8.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=g+h2(i+g,5.)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
 md=8.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=mg+vec2(x,y),r=g+h2(i+g,5.)-f;if(dot(mr-r,mr-r)>.0001)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}
 return md;}
vec2 alto(vec2 u){float c=grieta(u),g=smoothstep(0.,.05,c);return vec2(fbm(u,6.,7)*1.05+g*.17+.05*smoothstep(0.,.35,c),g);}
void main(){vec2 u=gl_FragCoord.xy/uL;float e=1./uL;vec2 a=alto(u);float dx=alto(u+vec2(e,0)).x-a.x,dy=alto(u+vec2(0,e)).x-a.x;
 vec2 q=-vec2(dx,dy)*uL/16.;o=vec4(clamp(q*.5+.5,0.,1.),a.y*(.55+.45*fbm(u+.5,9.,4)),smoothstep(.25,.75,fbm(u+.2,3.,4)));}`;

  const MURO = `
out vec4 o;
uniform vec2 uR; uniform float uE,uS,uT; uniform sampler2D uPiedra,uTalla; uniform float uHayTalla;
uniform vec4 uAnt; uniform vec3 uAntC,uLuz; uniform vec4 uFoco[6]; uniform vec3 uFocoC[6]; uniform int uN; uniform vec4 uLosa[10]; uniform int uM;
float ruido(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
// Sombra de los paneles: cuelgan a 46 px de la piedra y la tapan según de dónde venga la luz
float tapa(vec2 p,vec2 d,float b){float s=1.;for(int i=0;i<10;i++){if(i>=uM)break;vec4 r=uLosa[i];vec2 q=abs(p+d-r.xy-r.zw*.5)-r.zw*.5;float k=length(max(q,0.))+min(max(q.x,q.y),0.);s*=smoothstep(-b,b,k);}return s;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)/uE, m=p+vec2(0.,uS*.3); float W=uR.x/uE,H=uR.y/uE;
 vec4 a=texture(uPiedra,m/1240.), b=texture(uPiedra,m.yx/410.+.37);
 vec3 n=vec3((a.xy-.5)*2.1+(b.xy-.5)*.8,1.); float hondo=a.z;
 // El árbol de pasivas, tallado en grande. Se repite muy abajo, para las páginas largas
 if(uHayTalla>.5){float R=1020.;vec2 c=vec2(W*.5+min(W*.24,420.),760.+floor(max(m.y,0.)/2600.)*2600.),t=(m-c)/(2.*R)+.5;
  if(all(greaterThan(t,vec2(.002)))&&all(lessThan(t,vec2(.998)))){float e=1./1500.;float t0=texture(uTalla,t).r;
   vec2 g=vec2(texture(uTalla,t+vec2(e,0)).r-texture(uTalla,t-vec2(e,0)).r,texture(uTalla,t+vec2(0,e)).r-texture(uTalla,t-vec2(0,e)).r);
   n.xy+=g*1.5;hondo*=1.-t0*.42;}}
 n=normalize(n);
 float hum=texture(uPiedra,p/2100.+vec2(uT*.0035,-uT*.0012)+uS*.00006).a*texture(uPiedra,p/1300.+vec2(-uT*.0051,uT*.0008)+uS*.00009+.4).a;
 vec3 piedra=vec3(.036,.046,.045)*(.55+.75*hondo);
 // Luz de noche, fría, desde arriba a la izquierda
 vec3 L=normalize(vec3(-.55,-.72,.6)); float cae=mix(1.15,.62,smoothstep(0.,1.,p.y/H))*mix(1.06,.8,smoothstep(.15,1.,p.x/W));
 float lado=max(dot(n,L),0.); vec3 k=piedra*vec3(.76,1.,1.)*(.035+.36*lado*lado*mix(.35,1.,tapa(p,-L.xy/L.z*46.,22.)))*cae;
 // Tu luz: la del Espíritu, donde está el puntero
 vec3 d=vec3(uAnt.xy-p,uAnt.z); float r=dot(d,d), f=1./(1.+r/78000.); f*=f*uAnt.w; vec3 l=d*inversesqrt(r);
 float s=mix(.12,1.,tapa(p,d.xy*(46./uAnt.z),15.));
 k+=(piedra*3.3*max(dot(n,l),0.)+.05*pow(max(dot(reflect(-l,n),vec3(0,0,1)),0.),22.)*hondo)*uAntC*f*s;
 vec3 aire=uAntC*f*.022*(.4+hum);
 // Lo que arde en la página: esbirros en pie, nodos encendidos
 for(int i=0;i<6;i++){if(i>=uN)break;vec4 c=uFoco[i];d=vec3(c.xy-p,90.);r=dot(d,d);f=1./(1.+r/(c.z*c.z));f*=f*c.w;l=d*inversesqrt(r);k+=piedra*3.4*max(dot(n,l),0.)*uFocoC[i]*f;aire+=uFocoC[i]*f*.02*(.4+hum);}
 k+=aire;
 // Bruma baja con el color de la página
 float b0=smoothstep(.15,1.05,p.y/H); k+=hum*hum*(vec3(.010,.017,.018)*(.35+b0)+uLuz*.010*b0*b0);
 k*=1.-.42*smoothstep(.55,1.25,length((p/vec2(W,H)-.5)*vec2(1.25,1.1)));
 k=pow(k,vec3(1./2.2)); o=vec4(k+(ruido(gl_FragCoord.xy+fract(uT))-.5)/190.,1.);
}`;
  // Polvo que solo se ve dentro de una luz, y pavesas con la luz de la página. Cada capa se desplaza a su ritmo.
  const POLVO_V = `
in vec4 a; uniform vec2 uV; uniform float uE,uS,uT; uniform vec2 uP; uniform vec4 uAnt; uniform vec3 uAntC,uLuz; uniform vec4 uFoco[6]; uniform vec3 uFocoC[6]; uniform int uN; out vec4 vC;
void main(){float z=a.w,ascua=step(.7,a.z),capa=mix(.4,1.5,z*z); vec2 q;
 q.x=a.x*(uV.x+160.)-80.+sin(uT*(.11+.12*a.z)+a.y*40.)*(16.+30.*ascua)-uP.x*capa*26.;
 q.y=mod(a.y*(uV.y+240.)-uT*(3.5+8.*fract(a.z*7.)+ascua*17.)-uS*.3*capa-uP.y*capa*14.,uV.y+240.)-120.;
 vec3 c=vec3(0); float r=dot(uAnt.xy-q,uAnt.xy-q),f=1./(1.+r/52000.); c+=uAntC*f*f*uAnt.w*1.1;
 for(int i=0;i<6;i++){if(i>=uN)break;r=dot(uFoco[i].xy-q,uFoco[i].xy-q);f=1./(1.+r/(uFoco[i].z*uFoco[i].z*.8));c+=uFocoC[i]*f*f*uFoco[i].w;}
 float late=.55+.45*sin(uT*(1.3+2.*a.x)+a.y*60.);
 c=mix(c*.8+vec3(.012,.018,.018),uLuz*(.5+.5*late)*.85+c*.4,ascua);
 vC=vec4(c,mix(.9,.32,z*z)); gl_Position=vec4(q/uV*vec2(2.,-2.)+vec2(-1.,1.),0.,1.); gl_PointSize=uE*mix(2.2,mix(9.,6.5,ascua),z*z*z);}`;
  const POLVO_F = `in vec4 vC;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;float k=pow(max(1.-d,0.),1.6)*vC.a;o=vec4(pow(vC.rgb*k,vec3(1./2.2))*k,1.);}`;

  function muro() {
    const c = document.createElement("canvas"), G = lienzo(c, { alpha: false });
    if (!G) return null;
    c.className = "muro";
    c.setAttribute("aria-hidden", "true");
    document.body.prepend(c);
    const { gl, programa, textura, pon } = G, LADO = 1024, GRANOS = 130;
    const P = programa(TODO, MURO), Q = programa(POLVO_V, POLVO_F, ["a"]), T = programa(TODO, PIEDRA);
    const piedra = textura(null, LADO, LADO, { repite: true });
    let lista = false;
    Promise.all([P.lista, Q.lista, T.lista]).then(() => { // tallar la piedra, una sola vez
      const fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, piedra, 0);
      gl.viewport(0, 0, LADO, LADO);
      gl.useProgram(T.p);
      gl.uniform1f(T.u.uL, LADO);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.deleteFramebuffer(fb);
      gl.deleteProgram(T.p);
      gl.bindTexture(gl.TEXTURE_2D, piedra);
      gl.generateMipmap(gl.TEXTURE_2D);
      lista = true;
      pedir();
    }).catch((e) => { console.warn("Muro sin luz:", e.message); c.remove(); });
    let talla = null;
    const granos = gl.createVertexArray();
    gl.bindVertexArray(granos);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: GRANOS * 4 }, (_, i) => (Math.sin(i * 127.1 + 11.7) * 43758.5453) % 1).map(Math.abs), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    let W = 0, H = 0, E = 1, calidad = 1, antes = 0, pedido = 0, lento = 0, medido = 0, pintados = 0, perdido = false, cambio = false, t0 = performance.now(), luz = [1, 0.33, 0.08], alma = [0.21, 0.8, 0.63];
    const ant = { x: puntero.x, y: puntero.y, w: 0 }, pos = { x: 0, y: 0 }, focos = new Float32Array(24), focosC = new Float32Array(18), losas = new Float32Array(40);
    const vistos = new Set(), ojo = new IntersectionObserver((l) => { for (const e of l) e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target); pedir(); });
    const LOSAS = ".losa,.marco,.pieza,.opcion,dialog[open],.visor", FOCOS = "[data-foco],.nodo.vivo,.opcion.recomendada,.tropa-b[aria-pressed=true]";
    let censo = 0;
    function censar() { // qué paneles y qué luces hay. Se repite poco: la página casi nunca cambia de piezas
      const ahora = new Set(document.querySelectorAll(LOSAS + "," + FOCOS));
      for (const e of vistos) if (!ahora.has(e)) { vistos.delete(e); ojo.unobserve(e); }
      for (const e of ahora) ojo.observe(e);
      luz = color(document.querySelector("body[data-luz],main[data-luz],.umbral[data-luz],[data-luz-pagina]") ?? document.body, "--luz");
      alma = color(raiz, "--alma");
    }
    function medir() {
      E = Math.min(devicePixelRatio || 1, 1.25) * calidad;
      W = innerWidth;
      H = innerHeight;
      c.width = Math.max(2, Math.round(W * E));
      c.height = Math.max(2, Math.round(H * E));
    }
    function pintar(ahora) {
      pedido = 0;
      // Sin el foco se queda el último fotograma, cuando ya se ha encendido del todo
      if (perdido || document.hidden || nivel() === "apagadas" || (pintados > 60 && ausente())) return;
      const plenas = nivel() === "plenas", dt = Math.min(0.1, (ahora - antes) / 1000);
      if (plenas && !toca(ahora, antes)) return pedir();
      // Un equipo justo baja primero la resolución y, si no basta, deja la luz quieta. Cuenta tiempo y no fotogramas: cuanto peor va, antes se nota.
      if (plenas && antes && ahora - t0 > 2500) {
        const tardo = Math.min(250, ahora - antes);
        medido += tardo;
        if (tardo > (ahora - puntero.visto < 1500 && calidad > 0.55 ? 26 : 45)) lento += tardo;
        if (medido > 1600) {
          if (lento > medido / 2) { if (calidad > 0.55) { calidad *= 0.72; medir(); } else descansar(); }
          medido = lento = 0;
        }
      }
      antes = ahora;
      if (cambio) { cambio = false; medir(); } // a la vez que se pinta: cambiar el tamaño borra el lienzo
      if (ahora - censo > 700) { censo = ahora; censar(); }
      const t = plenas ? (ahora - t0) / 1000 : 20;
      const k = plenas ? Math.min(1, dt * 7) : 1, reposo = puntero.dentro ? null : { x: W * (0.7 + 0.1 * Math.sin(t * 0.13)), y: H * (0.3 + 0.07 * Math.sin(t * 0.19)) };
      ant.x += ((reposo?.x ?? puntero.x) - ant.x) * k;
      ant.y += ((reposo?.y ?? puntero.y) - ant.y) * k;
      ant.w += ((plenas ? (reposo ? 0.5 : 1) : 0.45) - ant.w) * Math.min(1, dt * 2.5 + (plenas ? 0 : 1));
      pos.x += ((ant.x / W - 0.5) * 2 - pos.x) * k;
      pos.y += ((ant.y / H - 0.5) * 2 - pos.y) * k;

      let nf = 0, nl = 0;
      for (const e of vistos) {
        const r = e.getBoundingClientRect();
        if (r.bottom < -80 || r.top > H + 80 || !r.width) continue;
        if (nf < 6 && e.matches(FOCOS)) {
          focos.set([r.left + r.width / 2, r.top + r.height / 2, Math.min(260, 90 + r.width * 0.45), +(e.dataset.foco || 0.8)], nf * 4);
          focosC.set(color(e, "--f", "--luz"), nf++ * 3);
        }
        if (nl < 10 && e.matches(LOSAS)) losas.set([r.left, r.top, r.width, r.height], nl++ * 4);
      }
      const pulso = plenas ? 0.94 + Math.sin(t * 9.1) * 0.025 + Math.sin(t * 23.3) * 0.02 : 1, S = scrollY;
      const comun = ({ u }) => {
        gl.uniform1f(u.uE, E); gl.uniform1f(u.uS, S); gl.uniform1f(u.uT, t);
        gl.uniform4f(u.uAnt, ant.x, ant.y, 150, ant.w * pulso); gl.uniform3fv(u.uAntC, alma); gl.uniform3fv(u.uLuz, luz);
        gl.uniform4fv(u.uFoco, focos); gl.uniform3fv(u.uFocoC, focosC); gl.uniform1i(u.uN, nf);
      };
      gl.viewport(0, 0, c.width, c.height);
      gl.disable(gl.BLEND);
      gl.useProgram(P.p);
      comun(P);
      gl.uniform2f(P.u.uR, c.width, c.height);
      gl.uniform4fv(P.u.uLosa, losas);
      gl.uniform1i(P.u.uM, nl);
      pon(0, piedra); gl.uniform1i(P.u.uPiedra, 0);
      pon(1, talla ?? piedra); gl.uniform1i(P.u.uTalla, 1); gl.uniform1f(P.u.uHayTalla, talla ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (plenas) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.useProgram(Q.p);
        comun(Q);
        gl.uniform2f(Q.u.uV, W, H);
        gl.uniform2f(Q.u.uP, pos.x, pos.y);
        gl.bindVertexArray(granos);
        gl.drawArrays(gl.POINTS, 0, W < 760 ? GRANOS / 2 : GRANOS);
        gl.bindVertexArray(null);
      }
      c.classList.add("listo");
      pintados++;
      if (plenas) pedir();
    }
    function pedir() { if (lista && !pedido) pedido = requestAnimationFrame(pintar); }
    const despierta = () => { puntero.visto = performance.now(); pedir(); };
    addEventListener("scroll", despierta, { passive: true });
    addEventListener("resize", () => { cambio = true; despierta(); }); // en el móvil llega cada vez que se esconde la barra
    document.addEventListener("visibilitychange", () => { antes = 0; pedir(); });
    addEventListener("focus", () => { antes = 0; pedir(); });
    avisos.addEventListener("luces", () => { antes = 0; pedir(); });
    // La gráfica puede quitarnos el sitio, por ejemplo al abrir el juego. Queda la piedra fija y se intenta otra vez más tarde
    c.addEventListener("webglcontextlost", () => { perdido = true; c.remove(); puesto = null; if (reintentos-- > 0) setTimeout(empezar, 8000); });
    medir();
    censar();

    // El árbol llega después, sin prisa: la página ya se puede leer.
    (window.requestIdleCallback ?? setTimeout)(() => cargar("js/talla.js").then(() => { talla = textura(dibujaTalla(window.TALLA)); pedir(); }).catch(() => {}));
    return { pedir };
  }
  const cargar = (que) => new Promise((bien, mal) => document.head.append(Object.assign(document.createElement("script"), { src: RUTA + que, onload: bien, onerror: mal })));

  // El dibujo del árbol en blanco sobre negro: surcos y engastes. Los datos los escribe herramientas/generar-arbol.py
  function dibujaTalla([nudos, trazos]) {
    const LADO = 2048, e = LADO / 16383, l = Object.assign(document.createElement("canvas"), { width: LADO, height: LADO }), g = l.getContext("2d");
    const palabras = (b) => new Uint16Array(Uint8Array.from(atob(b), (x) => x.charCodeAt(0)).buffer), N = palabras(nudos), A = palabras(trazos);
    const X = (i) => (N[i * 2] & 16383) * e, Y = (i) => N[i * 2 + 1] * e;
    g.fillStyle = "#000";
    g.fillRect(0, 0, LADO, LADO);
    g.strokeStyle = "#fff";
    g.lineCap = "round";
    g.lineWidth = 2.4;
    g.beginPath();
    for (let k = 0; k < A.length;) {
      const arco = A[k] >> 15, a = A[k++] & 32767, b = A[k++];
      g.moveTo(X(a), Y(a));
      if (!arco) { g.lineTo(X(b), Y(b)); continue; }
      const cx = A[k++] * e, cy = A[k++] * e, a1 = Math.atan2(Y(a) - cy, X(a) - cx);
      let d = Math.atan2(Y(b) - cy, X(b) - cx) - a1;
      d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI;
      g.arc(cx, cy, Math.hypot(X(a) - cx, Y(a) - cy), a1, a1 + d, d < 0);
    }
    g.stroke();
    for (let i = 0; i < N.length / 2; i++) {
      const r = [3.4, 5.5, 7.5, 12][N[i * 2] >> 14];
      g.beginPath();
      g.arc(X(i), Y(i), r, 0, 7);
      g.fillStyle = "#000";
      g.fill();
      g.lineWidth = r * 0.42;
      g.stroke();
    }
    return l;
  }

  let puesto = null, reintentos = 2;
  const empezar = () => { if (!puesto && nivel() !== "apagadas" && !document.querySelector("[data-muro=no]")) try { puesto = muro(); } catch (e) { console.warn("Muro sin luz:", e.message); } };
  empezar();
  avisos.addEventListener("luces", empezar);
})();
