// Lo que el 27-12-2026 se mudó al manual. Quien llegue con un enlace de antes acaba en su sitio nuevo
(() => { const id = location.hash.slice(1); if (['comprar', 'gemas', 'genesis', 'uncion', 'espiritu', 'build', 'filtro'].includes(id) && !document.getElementById(id)) location.replace((location.pathname.includes('/clases/') ? '../' : '') + 'manual.html#' + id); })();
// La lista de objetos enseña una etapa cada vez, y lo que comprar con tu dinero, una bolsa. Se acuerdan de la tuya en todas las guías. Sin JavaScript se ve todo seguido.
for (const [caja, CLAVE, etapas] of [['equipo', 'aeon-etapa', ['campana', 'mapas', 'final']], ['dinero', 'aeon-bolsa', ['inicio', 'rareza', 'cara']]]) {
  const listas = [...document.querySelectorAll(`[data-${caja}]`)];
  const lee = () => { try { return localStorage.getItem(CLAVE); } catch { return null; } }, guarda = e => { try { localStorage.setItem(CLAVE, e); } catch {} };
  const muestra = e => { for (const l of listas) { for (const b of l.querySelectorAll('[data-etapa]')) b.setAttribute('aria-pressed', b.dataset.etapa === e); for (const p of l.querySelectorAll('[data-panel]')) p.hidden = p.dataset.panel !== e; } };
  for (const l of listas) { const barra = l.querySelector('.etapas'); barra.hidden = false; barra.addEventListener('click', ev => { const b = ev.target.closest('[data-etapa]'); if (b) { guarda(b.dataset.etapa); muestra(b.dataset.etapa); } }); }
  if (listas.length) muestra(etapas.includes(lee()) ? lee() : etapas[0]);
}
// Las gemas, las de tu tramo. Se empieza por el de tu nivel, si lo has puesto en alguna guía de la clase, y se acuerda de lo que elijas. Sin JavaScript salen los dos
(() => {
  const CLAVE = 'aeon-tramo', listas = [...document.querySelectorAll('[data-gemas]')]; if (!listas.length) return;
  const lee = k => { try { return localStorage.getItem(k); } catch { return null; } }, clase = document.querySelector('.a-tu-nivel')?.dataset.clase;
  let nivel = 0; try { nivel = JSON.parse(lee('aeon-nivel'))[clase].nivel; } catch {}
  const muestra = cual => { for (const l of listas) { for (const b of l.querySelectorAll('[data-pon-tramo]')) b.setAttribute('aria-pressed', b.dataset.ponTramo === cual); for (const e of l.querySelectorAll('[data-tramo]')) e.hidden = e.dataset.tramo !== cual; } };
  for (const l of listas) { const barra = l.querySelector('.etapas'); barra.hidden = false; l.classList.add('con-tramo'); barra.onclick = ev => { const b = ev.target.closest('[data-pon-tramo]'); if (!b) return; try { localStorage.setItem(CLAVE, b.dataset.ponTramo); } catch {} muestra(b.dataset.ponTramo); }; }
  muestra(lee(CLAVE) || (nivel >= 45 ? 'despues' : 'antes'));
})();
// Las gemas de asistencia, por su nombre en español o en inglés, que es como salen en casi todas las guías y tiendas. También se acuerda
(() => {
  const CLAVE = 'aeon-nombres', botones = [...document.querySelectorAll('[data-nombres]')], nombres = [...document.querySelectorAll('[data-en]')].map(e => ({ e, es: e.textContent }));
  let en = false; try { en = localStorage.getItem(CLAVE) === 'en'; } catch {}
  const pinta = () => { for (const { e, es } of nombres) { e.textContent = en ? e.dataset.en : es; e.lang = en ? 'en' : 'es'; } for (const b of botones) { b.hidden = false; b.textContent = `Ver los nombres en ${en ? 'español' : 'inglés'}`; } };
  for (const b of botones) b.onclick = () => { en = !en; try { localStorage.setItem(CLAVE, en ? 'en' : 'es'); } catch {} pinta(); };
  if (botones.length) pinta();
})();
// «A tu nivel». Lo coge del optimizador, si allí ya se leyó el registro del juego, o del último que pusiste. Vale para todas las guías de la clase
(() => {
  const CLAVE = 'aeon-nivel', fichas = [...document.querySelectorAll('.a-tu-nivel')].map(e => ({ e, cifras: JSON.parse(e.dataset.cifras), defensas: e.dataset.defensas.split('|') })); if (!fichas.length) return;
  const lee = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } }, num = n => n.toLocaleString('es-ES', { useGrouping: 'always' }), clase = fichas[0].e.dataset.clase, tope = fichas[0].cifras.length;
  const puesto = lee(CLAVE)[clase], { personajes = [], cual, leido } = lee('aeon-optimizador-v1'), suyo = [personajes[cual], ...personajes].find(p => p && p.clase === clase && p.nivel && p.cuando), fecha = suyo ? new Date(leido) : null;
  let delJuego = !!suyo && !(puesto && puesto.cuando > fecha), nivel = Math.min(tope, delJuego ? suyo.nivel : puesto ? puesto.nivel : 1);
  const pinta = () => { for (const { e, cifras, defensas } of fichas) {
    const ya = l => l.filter(x => +x.dataset.n <= nivel), todos = s => [...e.querySelectorAll(s)], rango = e.querySelector('input'), [punto, vida, ...d] = cifras[nivel - 1];
    e.hidden = false; e.querySelector('output').textContent = rango.value = nivel; rango.style.setProperty('--p', (nivel - 1) / (tope - 1) * 100 + '%');
    e.querySelector('.origen').innerHTML = delJuego ? `El de tu personaje, según el registro que leíste el ${fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}.` : '¿Que salga solo? <a href="../../optimizador/index.html">Lee tu registro en el optimizador</a>.';
    // Los dos últimos pasos que ya deberías haber dado, y el siguiente
    const pasos = todos('.toca li'), dados = ya(pasos), sigue = pasos[dados.length]; for (const p of pasos) { p.hidden = p !== sigue && !dados.slice(-2).includes(p); p.classList.toggle('luego', p === sigue); }
    // Cada gema y cada asistencia dice en qué niveles va puesta, como «1-21 58-90»
    for (const x of todos('[data-va]')) x.hidden = !x.dataset.va.split(' ').some(r => { const [a, z] = r.split('-'); return a <= nivel && nivel <= z; });
    const engarces = e.querySelector('.engarces'); engarces.parentElement.hidden = !engarces.querySelector('li:not([hidden])');
    const filas = todos('.tropa-de'), fila = ya(filas).at(-1) || filas[0]; for (const f of filas) f.hidden = f !== fila;
    e.querySelector('.tu').innerHTML = punto === undefined ? `Todavía juegas con tus propios puntos. Esta ruta empieza en el nivel ${e.dataset.dia}.` : [`Punto <b>${punto}</b> de ${e.dataset.puntos}`, `<b>${num(vida)}</b> de vida, sin contar la del equipo`, 'De ' + defensas.map((n, i) => `<b>${num(d[2 * i])}</b> a <b>${num(d[2 * i + 1])}</b> de ${n}`).join(' y de ') + ', según tu ropa', ...(d.at(-1) ? [`Y hasta <b>${num(d.at(-1))}</b> de barrera rúnica, con <a href="#forja">la ropa forjada</a>`] : [])].join('<br>');
    e.querySelector('[data-ver]').hidden = punto === undefined;
    const etapa = nivel < 65 ? 'campana' : nivel < 87 ? 'mapas' : 'final'; for (const l of todos('.llevar')) { l.hidden = l.dataset.etapa !== etapa; const o = [...l.children], puedes = ya(o).slice(0, 4), luego = o.filter(x => +x.dataset.n > nivel).sort((a, b) => a.dataset.n - b.dataset.n)[0]; for (const x of o) { x.hidden = x !== luego && !puedes.includes(x); x.classList.toggle('luego', x === luego); } }
  } };
  // guia: la que mirabas al ponerlo. La portada se abre con ella
  const pon = (n, guia) => { nivel = Math.max(1, Math.min(tope, n)); delJuego = false; try { localStorage.setItem(CLAVE, JSON.stringify({ ...lee(CLAVE), [clase]: { nivel, guia, cuando: Date.now() } })); } catch {} pinta(); };
  for (const { e, cifras } of fichas) {
    const { id } = e.closest('.build'); e.querySelector('input').addEventListener('input', ev => pon(+ev.target.value, id)); for (const b of e.querySelectorAll('[data-p]')) b.onclick = () => pon(nivel + +b.dataset.p, id);
    // El árbol va plegado, y sin tamaño no se dibuja: primero se abre
    e.querySelector('[data-ver]').onclick = () => { const arbol = document.getElementById(e.id.replace(/nivel$/, 'arbol')), r = arbol.querySelector('input[type=range]'); arbol.closest('details').open = true; window.montarVisores(); r.value = cifras[nivel - 1][0]; r.dispatchEvent(new Event('input')); arbol.scrollIntoView(); };
  }
  pinta();
})();
// Los espectros. Con el último nivel que pusiste en una guía, o el de tu personaje si el optimizador ya leyó el registro, dice cuál es el mejor que puedes capturar y apaga los que te quedan lejos
(() => {
  const caja = document.querySelector('.por-nivel'); if (!caja) return;
  const lee = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } }, { personajes = [], cual, leido } = lee('aeon-optimizador-v1'), rango = caja.querySelector('input'), fichas = [...document.querySelectorAll('.criatura')];
  const tuyo = [...Object.values(lee('aeon-nivel')), { nivel: (personajes[cual] || personajes[0])?.nivel, cuando: +new Date(leido) }].filter(x => x.nivel).sort((a, b) => b.cuando - a.cuando)[0];
  const pinta = n => {
    caja.querySelector('output').textContent = rango.value = n; rango.style.setProperty('--p', (n - 1) / (rango.max - 1) * 100 + '%');
    for (const f of fichas) f.classList.toggle('luego', +f.dataset.n > n);
    // Al pasado del acto 3 se llega por la historia, no por nivel: mientras puedas no haber cruzado, sale también el siguiente
    const valen = fichas.filter(f => f.dataset.sitio && +f.dataset.n <= n), [mejor] = valen, aqui = n < 60 && mejor && 'pasado' in mejor.dataset && valen.find(f => !('pasado' in f.dataset)), di = f => `<a href="#${f.id}">${f.querySelector('h3 [data-en]').textContent}</a>, en ${f.dataset.sitio}`;
    caja.querySelector('.veredicto').innerHTML = mejor ? `El mejor que puedes capturar ya: ${di(mejor)}.${aqui ? ` ¿Aún no has cruzado el portal del tiempo? ${di(aqui)}.` : ''}` : `Todavía ninguno: Vincular espectro pide nivel ${fichas[0].closest('main').querySelector('[data-desde]').dataset.desde}.`;
  };
  const pon = n => pinta(Math.max(1, Math.min(+rango.max, n)));
  rango.addEventListener('input', () => pon(+rango.value)); for (const b of caja.querySelectorAll('[data-p]')) b.onclick = () => pon(+rango.value + +b.dataset.p);
  caja.hidden = false; if (tuyo) pon(tuyo.nivel); else { rango.value = 1; rango.style.setProperty('--p', '0%'); caja.querySelector('output').textContent = '¿?'; caja.querySelector('.veredicto').textContent = 'Ponlo y te digo cuál es el mejor que puedes capturar ya.'; }
})();
// Una clase con varios ejércitos tiene dos vistas, y manda la dirección: sin nada, la lista para elegir; con el nombre de uno o de una de sus partes, ese y nada más. Sin JavaScript se ve todo seguido.
// Va lo último: lo de arriba enseña y esconde partes, y si se bajara antes se llegaría a otro sitio
(() => {
  const main = document.getElementById('contenido'), builds = [...document.querySelectorAll('.build')], barra = document.querySelector('.pestanas'), varios = builds.length > 1; let actual = varios ? null : builds[0];
  if (!builds.length) return;
  const destapa = e => { for (let d = e.closest('details'); d; d = d.parentElement.closest('details')) d.open = true; }, temas = b => [...b.querySelectorAll('.tema')];
  // Al abrir un enlace se baja hasta su parte, de golpe. Al recargar o volver atrás no: el navegador ya te devuelve a donde estabas
  let baja = performance.getEntriesByType('navigation')[0]?.type === 'navigate';
  const muestra = salto => {
    // La dirección puede nombrar un ejército o una de sus partes, como #bruja-liche-gemas. Lo que vale para todos se lee desde cualquiera de las dos vistas
    const meta = document.getElementById(decodeURIComponent(location.hash.slice(1))), v = meta && meta.closest('.build'), antes = actual;
    if (varios) {
      actual = v || (meta && meta.closest('#comun') ? actual : null);
      main.dataset.vista = actual ? 'ejercito' : 'clase'; builds.forEach(b => b.hidden = b !== actual);
      barra.querySelectorAll('a').forEach(a => actual && a.hash === '#' + actual.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
      // Quien compara dos ejércitos sigue por el mismo tema
      if (antes && actual && antes !== actual) temas(antes).forEach((t, i) => { const z = temas(actual)[i]; if (z) z.open = t.open; });
    }
    if (!(salto || baja) || !meta) return;
    destapa(meta);
    // Antes de bajar: el árbol que aparece empuja lo que tiene debajo, y se llegaría a otra parte
    window.montarVisores && window.montarVisores();
    if (varios && meta === actual) scrollTo({ top: 0, behavior: 'instant' }); else meta.scrollIntoView({ behavior: 'instant' });
  };
  addEventListener('hashchange', muestra); muestra();
  // El árbol se dibuja al abrir su tema: cerrado no tiene tamaño
  document.addEventListener('toggle', e => { if (e.target.open && window.montarVisores) window.montarVisores(); }, true);
  // La letra llega después y cambia el alto de lo que hay encima: se vuelve a bajar, si nadie ha tocado la página
  for (const s of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(s, () => baja = false, { once: true, passive: true });
  document.fonts.ready.then(() => muestra());
})();
