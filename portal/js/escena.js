/* Escenas con profundidad. Un render plano se ve como un sitio: las columnas se mueven más que el fondo,
   la luz entra en haces y tu puntero alumbra lo que tiene cerca. Va después de aeon.js.

   Sola, en la entrada de una página:
     <section class="umbral" data-escena="nave" data-luz="bestia"><div class="escena-fondo"></div>…</section>
   Desde otro script, que lleva él los fotogramas (así la usa legion.js):
     const fondo = Escena.montar(caja, { escena: "nave", mano: true });
     fondo.medir({ x, y, ancho, alto }); fondo.pintar(segundos, vida); fondo.camara -> { x, y, z } en metros

   La que se monta sola queda en la entrada, para cambiarle la luz: entrada.escena.teñir(Aeon.color(entrada, "--luz")).
   Escenas: "nave", la catedral del portal; "camino", la ilustración de PathFinder, y "portada", la misma con nuestra tropa. La profundidad no se guarda
   en una imagen: la nave se calcula con las mismas medidas de herramientas/3d/nave.py y el camino, con siluetas.
   Sin WebGL2, o con las luces apagadas, se queda la imagen fija que pone aeon.css. */
(() => {
  if (!window.Aeon) return;
  const { RUTA, quieto, puntero, toca, lienzo, color, TODO, avisos } = Aeon;

  /* ---------- Profundidad ---------- */
  // La cámara de nave.py: a 0,95 m del suelo, mirando recto, con el horizonte al 58,5 % del alto.
  const HONDO_NAVE = `
out vec4 o; uniform vec2 uR; const float K=1.68214;
void tubo(vec2 uv,float x,float y,float z0,float dx,float dz,inout float d){float c=y+7.;if(abs(dx*c-x)<.15&&.95+dz*c>z0)d=min(d,c);}
void tela(float x,float y,float an,float al,float dx,float dz,inout float d){float c=y+7.,X=dx*c-x,Z=.95+dz*c;if(abs(X)<an*.5&&Z<12.1&&Z>12.-al*(.93+.05*sin(X*19.)))d=min(d,c);}
// La fila de abajo del lienzo es la de arriba de la foto, así que aquí no se da la vuelta
void main(){vec2 uv=gl_FragCoord.xy/uR; float dx=(uv.x-.5)*K,dz=(.585-uv.y)/2.5*K,ax=max(abs(dx),1e-4),d=47.3;
 if(dz<0.){float t=.95/-dz;for(int i=0;i<8;i++)t=(.95-min(1.5,pow(max(0.,(ax*min(t,60.)-5.2)/4.),1.5)*.6))/-dz;d=min(d,max(t,1.2));}
 d=min(d,17./ax);
 float t=8.65/ax,y=t-7.,k=floor((y+2.5)/6.6),a=y-(-2.5+6.6*k+.75),m=min(a,5.1-a),R=4.845,arco=m>0.?6.7+sqrt(max(0.,R*R-(R-m)*(R-m))):6.8;
 if(y>-2.5&&.95+dz*t>arco)d=min(d,t);
 for(int i=0;i<7;i++){float c=4.5+6.6*float(i),z=.95+dz*(c-.9),r=z<.55?1.45:z<1.1?1.3:z<1.45?1.12:z<5.9?1.0:z<7.15?1.27:.86,A=ax*ax+1.,B=ax*9.2+c,Q=B*B-A*(84.64+c*c-r*r);
  if(Q>0.){float s=(B-sqrt(Q))/A;if(s>0.)d=min(d,s);}
  if(i>1&&i!=3){vec2 q=vec2(ax*c,(.95+dz*c-9.8)/.95);if(abs(length(q-vec2(-9.2+17.48,0.)*vec2(-1.,1.)*-1.)-17.48)<.5&&q.y>0.)d=min(d,c);}}
 tela(-5.4,10.7,2.,7.5,dx,dz,d);tela(5.4,10.7,2.,8.4,dx,dz,d);tela(-5.6,23.9,2.2,8.,dx,dz,d);tela(5.6,23.9,2.2,7.,dx,dz,d);
 tubo(uv,-3.4,4.2,6.15,dx,dz,d);tubo(uv,3.9,7.,7.35,dx,dz,d);tubo(uv,-6.9,4.5,4.25,dx,dz,d);tubo(uv,7.,4.,5.25,dx,dz,d);tubo(uv,2.2,17.3,8.85,dx,dz,d);
 o=vec4(clamp(3.4/d,0.,1.),0.,0.,1.);}`;

  // La ilustración del camino, por planos, de lejos a cerca. Medidas en píxeles de la imagen (2172 x 724).
  const PLANOS = [
    [.07, "M1535 175L1570 120L1690 95L1705 30L1755 28L1790 75L1845 120L1880 210L1700 215Z"],
    [.12, "M880 724V330L960 200L1060 40L1100 25L1200 40L1270 70L1300 110L1400 130L1560 190L1690 180L1860 200L2172 190V724Z"],
    [.17, "M1180 724V350L1330 300L1460 260L1690 262L1720 400L1690 600L1500 640Z M1880 330L1950 170L2000 150L2075 30L2110 190L2100 330Z"],
    [.24, "M770 330L865 300V200L930 150L962 170V260L1010 262L1020 320L1150 322V278L1200 272V335L1425 345L1495 350V400L1330 415V560L1300 575L1270 440L1205 420V545L1165 555L1150 420L1040 380L1015 480L880 470L770 420Z"],
    [.32, "M1195 640L1240 450L1270 640L1390 640L1415 505L1450 640L1330 724H1200Z M780 640L820 360L870 480L900 640Z"],
    [.52, "M560 724L640 590L720 470L800 560L880 560L960 600L1040 575L1070 410L1105 440V575L1190 565L1225 600L1215 690L1390 610L1330 724Z"],
    [.74, "M0 0H1060L1040 90L1050 130L930 110L850 145L780 110L800 160L745 200L735 300L700 420L690 480L720 560L740 600L640 640L560 724H0Z"],
    [.86, "M1318 700L1440 605L1500 548L1560 552L1640 520L1660 455L1690 460L1700 420L1900 300L2070 240L2172 165V724H1318Z M2090 200L2172 0V200Z"],
    [1, "M1689 480A202 186 0 1 0 2093 480A202 186 0 1 0 1689 480Z M1952 285A60 50 0 1 0 2072 285A60 50 0 1 0 1952 285Z"],
  ];

  // La aguja de la brújula, con su gema, en el plano de la esfera: centro 0 y puntas a distancia 1
  const AGUJA = "M-.005-.875L.045-.875L.19-.243L.722-.722L.372-.075L1.03-.03L.35.2L.73.695L.155.386L-.015 1.1L-.115.39L-.715.712L-.31.205L-1.01-.037L-.294-.067L-.503-.495L-.665-.715L-.45-.497L-.1-.23ZM-.017-1.241L.126-1.06L.017-.889L-.138-1.053Z";

  /* ---------- Luz ---------- */
  const COMUN = `
out vec4 o; uniform vec2 uR,uFin; uniform vec4 uCaja; uniform vec3 uCam,uLuz,uAlma; uniform vec4 uAnt; uniform float uT,uVida,uTinte; uniform sampler2D uF,uH,uD;
float azar(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(azar(i),azar(i+vec2(1,0)),f.x),mix(azar(i+vec2(0,1)),azar(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(17.,9.2);a*=.5;}return s;}
// Con el nivel fijo: en un bucle, texture() hace que el compilador de Windows tarde segundos en abrir la página
float hondo(vec2 q){return textureLod(uD,q,0.).r;}
// Por abajo se funde con el muro
float funde(){return clamp((uFin.y-1.+gl_FragCoord.y/uR.y)/(uFin.y-uFin.x),0.,1.);}
// Para la luz y la niebla basta la profundidad borrosa: así no se marcan los cantos del cálculo
float blando(vec2 q){return (textureLod(uD,q,3.).r+textureLod(uD,q+vec2(.012,0),3.).r+textureLod(uD,q-vec2(.012,0),3.).r+textureLod(uD,q+vec2(0,.03),3.).r+textureLod(uD,q-vec2(0,.03),3.).r)*.2;}
vec2 mira(vec2 p,float s); vec3 pinta(vec2 p,vec2 q,float s);
// Avanza de cerca a lejos hasta dar con lo que se ve desde donde está la cámara ahora
void main(){vec2 p=(vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)-uCaja.xy)/uCaja.zw; float s=1.,s0=1.,e0=-1.; vec2 q=p;
 for(int i=0;i<=22;i++){float k=1.-float(i)/22.;s=k*k;q=mira(p,s);float e=hondo(q)-s;if(e>=0.){s=mix(s0,s,i==0?1.:e0/(e0-e));q=mira(p,s);break;}s0=s;e0=e;}
 q=clamp(q,.001,.999); vec3 c=pinta(p,q,max(blando(q),.01)); c=mix(c,.78+.24*(1.-exp((.78-c)/.24)),step(.78,c)); o=vec4(c+(azar(gl_FragCoord.xy+fract(uT))-.5)/160.,1.)*funde();}`;

  const NAVE = `
const vec2 C=vec2(.5,.585),SOL=vec2(.5,.31); const float K=1.68214,Q=1./3.4;
vec2 mira(vec2 p,float s){return C+(p-C)*(1.-uCam.z*s*Q)+vec2(uCam.x,-uCam.y*2.5)*s*Q/K;}
vec3 sitio(vec2 q,float s){float d=1./(s*Q);return vec3((q.x-.5)*K*d,(C.y-q.y)/2.5*K*d,d);}
vec3 pinta(vec2 p,vec2 q,float s){
 vec3 f=texture(uF,q).rgb,h=texture(uH,q).rgb; float alb=dot(f,vec3(.5))+dot(h,vec3(.4,.3,.1));
 // El fuego de la tropa enciende la nave; con otra familia, la nave toma su color
 float late=.9+.07*sin(uT*7.3+q.x*9.)+.06*n(vec2(uT*3.1,q.x*5.));
 h=mix(h,dot(h,vec3(.62,.4,.1))*.72*uLuz/dot(uLuz,vec3(.2126,.7152,.0722)),uTinte); vec3 c=f+h*uVida*late;
 // Haces desde el rosetón: solo pasa la luz que no tapan columnas ni estandartes
 float r=0.,j=azar(gl_FragCoord.xy);vec2 paso=(SOL-p)/18.;for(int i=0;i<18;i++){vec2 u=p+paso*(float(i)+j);r+=smoothstep(.078,.066,hondo(u))*dot(textureLod(uF,u,2.).rgb,vec3(.4));}
 float lejos=length((p-SOL)*vec2(2.5,1.)),polvo=fbm(vec2(p.x*7.-uT*.05,p.y*3.+uT*.02));
 c+=vec3(.50,.78,.80)*r/18.*exp(-lejos*1.5)*(.25+.9*polvo)*.62*smoothstep(0.,.35,lejos);
 // Tu luz, en el punto de la nave al que apuntas
 float sl=max(blando(clamp(uAnt.xy,.01,.99)),.13);vec3 L=sitio(uAnt.xy,sl);L.z-=1.1;vec3 v=sitio(q,s)-L;float a=1./(1.+dot(v,v)/(3.2+.16*L.z*L.z*.12));
 vec2 w=(p-uAnt.xy)*vec2(2.5,1.); c+=uAlma*uAnt.z*(a*a*(alb*1.25+.05)+.075*exp(-dot(w,w)*46.)*(.5+polvo));
 // Bruma a ras de suelo, más densa lejos
 float b=smoothstep(.42,.64,p.y)*smoothstep(1.05,.62,p.y)*fbm(vec2(p.x*5.-uT*.045,p.y*13.+uT*.01)+s*3.);
 c+=mix(vec3(.10,.17,.18),uLuz*.32,uVida*.5)*b*b*(1.-s)*.7;
 return c;}`;

  const CAMINO = `
vec2 mira(vec2 p,float s){return p+vec2(uCam.x*.011,-uCam.y*.022)*s+(p-vec2(.62,.45))*(-uCam.z*.02*s);}
const vec2 E=vec2(3.,1.),FOTO=vec2(2172.,724.),C0=vec2(1885.8,466.75); const float PASO=.785398;
// De la esfera a la ilustración y al revés, medido en ella. El centro de la aguja sobresale 19 píxeles
const mat2 M=mat2(136.56,28.14,-38.41,115.48),I=mat2(.006853,-.00167,.002279,.008104); uniform sampler2D uRosa;
mat2 rota(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec2 alza(vec2 u){return vec2(0.,-19.*max(0.,1.-length(u)));}
vec2 plano(vec2 q){vec2 w=q*FOTO-C0;return I*(w-alza(I*(w-alza(I*w))));}
vec3 esfera(vec2 u,float l){return textureLod(uF,(C0+alza(u)+M*u)/FOTO,l).rgb;}
// La aguja gira de verdad: se recorta, se pinta girada con su sombra y donde estaba se ve la esfera
vec3 aguja(vec2 u,vec3 f){
 float l=max(0.,log2(FOTO.x/uCaja.z)),z=max(0.,log2(3132./uCaja.z)),r=length(u),a=atan(u.y,u.x),k=floor(a/PASO+.5)*PASO; mat2 R=rota(-uAnt.w); vec2 g=R*u;
 // Esfera limpia: el trozo que hay entre dos puntas, apretado donde la punta es más ancha que el hueco
 float d=r<.42?.84-r:r,h=.187*(1.-d)/d,t=k+.3927+(a-k)*clamp((.343-h)/(h+.07),.2,1.);
 vec3 c=mix(f,esfera(d*vec2(cos(t),sin(t)),l),textureLod(uRosa,u/2.6+.5,z).g);
 c*=1.-.62*textureLod(uRosa,R*(u-vec2(.03,.05))/2.6+.5,z).b;
 // Cada cara brilla según le da la luz, que viene de arriba a la izquierda
 float b=atan(g.y,g.x),e=floor(b/PASO+.5)*PASO,lado=clamp(length(g)*sin(b-e)*28.,-1.,1.)*.24;
 c=mix(c,esfera(g,l)*(.76-lado*sin(e+2.3562+uAnt.w))/(.76-lado*sin(e+2.3562)),textureLod(uRosa,g/2.6+.5,z).r);
 return mix(f,c,smoothstep(.178,.192,length(u-vec2(0.,.03))));} // la bola del centro no gira
vec3 pinta(vec2 p,vec2 q,float s){
 vec3 f=texture(uF,q).rgb; vec2 u=plano(q); if(dot(u,u)<1.69)f=aguja(u,f); vec3 c=f; float lejos=1.-smoothstep(.66,.8,s);
 // El camino y las hogueras: lo que en la ilustración es luz, aquí late y avanza hacia la fortaleza
 float asc=smoothstep(.30,.62,f.r-f.b)*smoothstep(.45,.8,f.r)*lejos, ola=pow(.5+.5*sin(q.x*46.-q.y*14.-uT*1.5),6.);
 c+=f*asc*(.16+.95*ola+.24*sin(uT*8.+q.x*60.)*.5);
 vec3 g=vec3(0);for(int i=0;i<6;i++){vec2 u=vec2(cos(float(i)*1.05),sin(float(i)*1.05))*vec2(.0045,.0135);vec3 t=textureLod(uF,q+u,2.).rgb;g+=t*smoothstep(.30,.62,t.r-t.b)*smoothstep(.45,.8,t.r);}
 c+=g/6.*lejos*(.35+.75*ola);
 // Hoguera del exiliado
 vec2 h=(p-vec2(.4055,.80))*E;c+=vec3(1.,.42,.12)*exp(-dot(h,h)*26.)*(.16+.05*sin(uT*9.)+.05*n(vec2(uT*5.,1.)))*smoothstep(.9,.4,s);
 // Niebla entre planos
 float b=fbm(vec2(p.x*7.-uT*.035-s*4.,p.y*4.5+uT*.012+s*7.));c=mix(c,vec3(.33,.46,.46),smoothstep(.42,.95,b)*.42*smoothstep(.62,.1,s)*smoothstep(.02,.2,p.y));
 // Tu luz
 vec2 v=(p-uAnt.xy)*E;float d=dot(v,v);c+=uAlma*uAnt.z*(exp(-d*13.)*(dot(f,vec3(.36))*.85+.02));
 vec2 gema=rota(-uAnt.w)*u+vec2(.003,1.06);c+=vec3(.2,1.,.82)*exp(-dot(gema,gema)*34.)*(.25+.2*sin(uT*1.8));
 return c;}`;

  const ESCENAS = {
    nave: { fotos: ["img/legion/nave_f.webp", "img/legion/nave_h.webp"], w: 2.5, y: 0.45, luz: NAVE, camara: [0.34, 0.09, 1.9], ascuas: [0.5, 0.98] },
    camino: { fotos: ["img/pathfinder.jpg"], w: 3, x: [0.72, 0.6], y: 0.55, luz: CAMINO, camara: [1, 0.5, 1], ascuas: [0.406, 0.84] },
    portada: { fotos: ["img/portada.webp"], w: 3, x: [0.38, 0.64], y: 0.55, luz: CAMINO, camara: [1, 0.5, 1], ascuas: [0.406, 0.84] },
  };

  // Pavesas que suben, con su sitio en la escena: las cercanas son grandes y van deprisa.
  const PAVESA_V = `
in vec4 a; uniform vec4 uCaja; uniform vec2 uR,uNace; uniform vec3 uCam,uLuz; uniform float uT,uE,uFuerza,uAncho; out vec4 vC;
void main(){float z=.12+.88*a.w*a.w,v=fract(a.z+uT*(.035+.05*a.y)),s=z; vec2 q=vec2(uNace.x+(a.x-.5)*uAncho*(1.+.4*v)+sin(uT*(.5+a.y)+a.x*50.)*.012,uNace.y-v*(.35+.55*a.y));
 q=vec2(.5,.585)+(q-vec2(.5,.585))/(1.-uCam.z*s*.29)-vec2(uCam.x,0.)*s*.17*.34;
 vec2 p=(uCaja.xy+q*uCaja.zw)/uR; vC=vec4(uLuz,sin(v*3.1416)*uFuerza*(.6+.4*sin(uT*(5.+9.*a.x)+a.z*30.))*mix(1.,.45,a.w)); gl_Position=vec4(p*vec2(2.,-2.)+vec2(-1.,1.),0.,1.); gl_PointSize=uE*mix(2.,8.5,a.w*a.w*a.w);}`;
  const PAVESA_F = `in vec4 vC;out vec4 o;uniform vec2 uR,uFin;float funde(){return clamp((uFin.y-1.+gl_FragCoord.y/uR.y)/(uFin.y-uFin.x),0.,1.);}void main(){float d=length(gl_PointCoord-.5)*2.,k=max(1.-d,0.);o=vec4((vC.rgb*k*k+vec3(1.,.9,.7)*pow(k,6.)*.7)*vC.a*funde(),0.);}`;

  // Con doble clic (file://) WebGL no puede leer las imágenes sueltas: entonces van dentro de js/datos-escenas.js.
  let sueltas;
  async function foto(ruta) {
    const i = new Image();
    if (location.protocol === "file:") {
      sueltas ??= new Promise((bien, mal) => document.head.append(Object.assign(document.createElement("script"), { src: RUTA + "js/datos-escenas.js", onload: bien, onerror: mal })));
      await sueltas;
      i.src = window.FOTOS[ruta];
    } else i.src = RUTA + ruta;
    await i.decode();
    return i;
  }

  const normal = (c) => { const m = Math.max(...c); return c.map((v) => (v / m) ** (1 / 2.2)); };

  const hoja = (width, height) => Object.assign(document.createElement("canvas"), { width, height });
  // Desenfocar reduciendo a la mitad y volviendo a ampliar. ctx.filter sería más corto, pero Safari no lo tiene
  function difumina(l, pasos) {
    const capas = [l];
    for (let i = 0; i < pasos; i++) { const a = capas[i], b = hoja(Math.ceil(a.width / 2), Math.ceil(a.height / 2)); b.getContext("2d").drawImage(a, 0, 0, b.width, b.height); capas.push(b); }
    for (let i = pasos - 1; i >= 0; i--) { const c = capas[i].getContext("2d"); c.resetTransform(); c.globalCompositeOperation = "copy"; c.drawImage(capas[i + 1], 0, 0, capas[i].width, capas[i].height); }
    return l;
  }

  function montar(caja, { escena = "nave", mano = false, foco = 0.66 } = {}) {
    const D = ESCENAS[escena], c = document.createElement("canvas"), G = D && lienzo(c);
    if (!G) return null;
    const { gl, programa, textura, pon } = G;
    c.setAttribute("aria-hidden", "true");
    caja.prepend(c);
    const P = programa(TODO, COMUN + D.luz), Q = programa(PAVESA_V, PAVESA_F, ["a"]), T = escena === "nave" && programa(TODO, HONDO_NAVE);

    /* Profundidad, una sola vez */
    let hondo, rosa;
    function ahondar() {
      const fb = gl.createFramebuffer(), w = 1280, h = 512;
      hondo = textura(null, w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, hondo, 0);
      gl.viewport(0, 0, w, h);
      gl.useProgram(T.p);
      gl.uniform2f(T.u.uR, w, h);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.deleteFramebuffer(fb);
      gl.deleteProgram(T.p);
      gl.bindTexture(gl.TEXTURE_2D, hondo);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    if (!T) {
      const l = hoja(724, 241), g = l.getContext("2d");
      g.fillStyle = "#050505";
      g.fillRect(0, 0, 724, 241);
      for (const [s, d] of PLANOS) {
        const v = Math.round(s * 255), h = hoja(724, 241), c = h.getContext("2d");
        c.scale(1 / 3, 1 / 3);
        c.fillStyle = `rgb(${v},${v},${v})`;
        c.fill(new Path2D(d));
        g.drawImage(difumina(h, s < 0.5 ? 2 : 1), 0, 0);
      }
      // El lienzo va de arriba abajo y la textura de abajo arriba, igual que las fotos: se sube tal cual
      hondo = textura(l);
      // Rojo, la aguja; verde, la aguja y la sombra que tiene pintada; azul, su sombra nueva
      const r = hoja(512, 512).getContext("2d"), forma = new Path2D(AGUJA), u = 512 / 2.6;
      r.fillRect(0, 0, 512, 512);
      r.globalCompositeOperation = "lighter";
      for (const [tinta, pasos, x, y] of [["#f00", 0, 0, 0], ["#0f0", 2, 0, 0], ["#0f0", 2, 0.03, 0.04], ["#00f", 3, 0, 0]]) {
        const h = hoja(512, 512), c = h.getContext("2d");
        c.setTransform(u, 0, 0, u, 256 + x * u, 256 + y * u);
        c.lineWidth = 0.06;
        c.fillStyle = c.strokeStyle = tinta;
        c.fill(forma);
        if (tinta === "#0f0") c.stroke(forma);
        r.drawImage(difumina(h, pasos), 0, 0);
      }
      rosa = textura(r.canvas);
    }

    const N = 64, va = gl.createVertexArray();
    gl.bindVertexArray(va);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: N * 4 }, (_, i) => Math.abs((Math.sin(i * 91.7 + 3.1) * 43758.5453) % 1)), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    let fotos = null, W = 0, H = 0, E = 1, rect = { x: 0, y: 0, ancho: 1, alto: 1 }, luz = [1, 0.62, 0.3], tinte = 0, metaLuz = luz, metaTinte = 0, fin = [2, 3], antes = 0, giro = 0, impulso = 0, pedido = 0, visible = true;
    const alma = normal(color(document.documentElement, "--alma")), camara = { x: 0, y: 0, z: 0 }, ant = { x: 0.6, y: 0.4, w: 0 };

    function medir(r) {
      const b = caja.getBoundingClientRect();
      if (!b.width) return;
      W = b.width; H = b.height;
      E = Math.min(devicePixelRatio || 1, W > 2000 ? 1 : 1.5);
      c.width = Math.round(W * E); c.height = Math.round(H * E);
      if (r) { rect = r; return; }
      // Como «cover», pero con el punto de interés donde diga foco. Sobra algo por los lados para el paralaje.
      const f = W < 760 ? 0.5 : foco, alto = Math.max(H * 1.06, escena === "nave" ? (W * Math.max(f, 1 - f) * 2.08) / D.w : (W * 1.05) / D.w), ancho = alto * D.w;
      rect = { ancho, alto, x: escena === "nave" ? W * f - ancho / 2 : (W - ancho) * D.x[+(W >= 760)], y: (H - alto) * D.y };
    }
    /* La familia que manda. Con brasa la nave arde como en el render; con otra, toma su color. */
    function teñir(rgb, directo) {
      metaLuz = normal(rgb);
      metaTinte = metaLuz[0] > 0.95 && metaLuz[2] < 0.62 ? 0 : 1;
      if (directo) { luz = [...metaLuz]; tinte = metaTinte; }
    }

    function pintar(t, vida = 1) {
      if (!fotos || !W) return;
      const ahora = performance.now(), dt = Math.min(0.1, (ahora - antes) / 1000), quieta = quieto.matches, b = c.getBoundingClientRect();
      antes = ahora;
      const k = quieta ? 1 : Math.min(1, dt * 3.2), px = puntero.dentro ? (puntero.x / innerWidth - 0.5) * 2 : Math.sin(t * 0.17) * 0.45, py = puntero.dentro ? (puntero.y / innerHeight - 0.5) * 2 : Math.sin(t * 0.23) * 0.4;
      const [cx, cy, cz] = D.camara, baja = Math.max(0, Math.min(1, -b.top / Math.max(1, b.height)));
      camara.x += ((quieta ? 0 : px * cx) - camara.x) * k;
      camara.y += ((quieta ? 0 : -py * cy) - camara.y) * k;
      camara.z += ((quieta ? 0 : baja * cz) - camara.z) * (quieta ? 1 : Math.min(1, dt * 8));
      const ux = (puntero.x - b.left - rect.x) / rect.ancho, uy = (puntero.y - b.top - rect.y) / rect.alto, cerca = puntero.dentro && !quieta && puntero.y > b.top - 60 && puntero.y < b.bottom + 60;
      ant.x += (ux - ant.x) * Math.min(1, dt * 7); ant.y += (uy - ant.y) * Math.min(1, dt * 7); ant.w += ((cerca ? 1 : 0) - ant.w) * Math.min(1, dt * 3);
      // La aguja busca tu puntero como una de verdad: se pasa, vuelve y se queda
      const ax = ux * 2172 - 1885.8, ay = uy * 724 - 466.75, falta = (cerca ? Math.atan2(0.008104 * ay - 0.00167 * ax, 0.006853 * ax + 0.002279 * ay) + Math.PI / 2 : Math.sin(t * 0.5) * 0.06) - giro;
      impulso = quieta ? 0 : impulso + (Math.atan2(Math.sin(falta), Math.cos(falta)) * 20 - impulso * 3.6) * dt;
      giro += impulso * dt;
      const mezcla = quieta ? 1 : Math.min(1, dt * 2.6);
      luz = luz.map((v, i) => v + (metaLuz[i] - v) * mezcla);
      tinte += (metaTinte - tinte) * mezcla;

      const u = P.u, poner = (u) => { gl.uniform2f(u.uR, c.width, c.height); gl.uniform4f(u.uCaja, rect.x * E, rect.y * E, rect.ancho * E, rect.alto * E); gl.uniform3f(u.uCam, camara.x, camara.y, camara.z); gl.uniform3fv(u.uLuz, luz); gl.uniform1f(u.uT, t); gl.uniform2fv(u.uFin, fin); };
      gl.viewport(0, 0, c.width, c.height);
      gl.disable(gl.BLEND);
      gl.useProgram(P.p);
      poner(u);
      gl.uniform3fv(u.uAlma, alma);
      gl.uniform4f(u.uAnt, ant.x, ant.y, ant.w, giro);
      gl.uniform1f(u.uVida, vida);
      gl.uniform1f(u.uTinte, tinte);
      pon(0, fotos[0]); gl.uniform1i(u.uF, 0);
      pon(1, fotos[1] ?? fotos[0]); gl.uniform1i(u.uH, 1);
      pon(2, hondo); gl.uniform1i(u.uD, 2);
      if (rosa) { pon(3, rosa); gl.uniform1i(u.uRosa, 3); }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!quieta && vida > 0.02) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.useProgram(Q.p);
        poner(Q.u);
        gl.uniform2fv(Q.u.uNace, D.ascuas);
        gl.uniform1f(Q.u.uAncho, escena === "nave" ? Math.min(0.95, (W / rect.ancho) * 1.1) : 0.02);
        gl.uniform1f(Q.u.uE, E * Math.max(0.8, rect.alto / 900));
        gl.uniform1f(Q.u.uFuerza, Math.min(1, vida));
        gl.bindVertexArray(va);
        gl.drawArrays(gl.POINTS, 0, escena === "nave" ? N : N / 2);
        gl.bindVertexArray(null);
      }
    }

    const lista = Promise.all([...D.fotos.map(foto), ...[P, Q, T].map((x) => x?.lista)]).then((l) => { if (T) ahondar(); fotos = l.slice(0, D.fotos.length).map((i) => textura(i)); return true; }, (e) => { console.warn("Escena sin profundidad:", e.message); c.remove(); return false; });
    c.addEventListener("webglcontextlost", () => { fotos = null; caja.classList.remove("lista", "honda"); });
    /* Al principio funde la caja entera una máscara de aeon.css. Cuando la escena ya se ve, se funde cada lienzo por su cuenta, entre
       estas dos alturas: con la máscara puesta, el navegador lo recompone todo en cada fotograma. */
    const yo = { lienzo: c, camara, medir, teñir, pintar, lista, fundir(desde, hasta) { fin = [desde, hasta]; caja.classList.add("honda"); } };
    if (mano) return yo;

    /* Sola: se mide, se pinta y se para cuando no se ve */
    const t0 = performance.now(), funde = () => { if (desde && performance.now() - desde > 1300) yo.fundir(1 - 110 / H, 1); };
    let desde = 0;
    const fotograma = (a) => { pedido = 0; if (!visible || document.hidden) return; if (!quieto.matches && !toca(a, antes)) return pedir(); funde(); pintar(quieto.matches ? 4 : (a - t0) / 1000, 0.72); if (!quieto.matches) pedir(); };
    const pedir = () => { if (!pedido) pedido = requestAnimationFrame(fotograma); };
    teñir(color(caja, "--luz"), true);
    lista.then((bien) => {
      if (!bien) return;
      medir();
      pedir();
      requestAnimationFrame(() => { caja.classList.add("lista"); desde = performance.now(); });
      new ResizeObserver(() => { medir(); pedir(); }).observe(caja);
      new IntersectionObserver((avisos) => { visible = avisos.at(-1).isIntersecting; if (visible) pedir(); }).observe(caja);
      document.addEventListener("visibilitychange", pedir);
      avisos.addEventListener("luces", pedir);
    });
    return yo;
  }

  window.Escena = { montar, nombres: Object.keys(ESCENAS) };
  const empezar = () => {
    if (Aeon.nivel() === "apagadas") return;
    for (const u of document.querySelectorAll("[data-escena]:not([data-lider])")) if (!u.dataset.montada) { u.dataset.montada = "si"; u.escena = montar(u.querySelector(".escena-fondo"), { escena: u.dataset.escena }); }
  };
  empezar();
  avisos.addEventListener("luces", empezar);
})();
