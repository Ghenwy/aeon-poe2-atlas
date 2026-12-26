// Una clase con varias guías enseña solo la elegida. Sin JavaScript se ven todas seguidas.
(() => {
  const builds = [...document.querySelectorAll('.build')], barra = document.querySelector('.pestanas'); let actual = builds[0];
  const muestra = () => {
    // La dirección puede nombrar una guía o una de sus partes, como #bruja-liche-gemas
    const meta = document.getElementById(decodeURIComponent(location.hash.slice(1))), v = meta && meta.closest('.build'); actual = v || actual;
    if (barra) { builds.forEach(b => b.hidden = b !== actual); barra.querySelectorAll('a').forEach(a => a.hash === '#' + actual.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
    // Antes de bajar: el árbol de la guía que aparece empuja lo que tiene debajo, y se llegaría a otra parte
    window.montarVisores && window.montarVisores();
    if (v) (barra && v === meta ? barra : meta).scrollIntoView();
  };
  if (builds.length) { addEventListener('hashchange', muestra); muestra(); }
})();
// La lista de objetos enseña una etapa cada vez y se acuerda de la tuya en todas las guías. Sin JavaScript se ven las tres seguidas.
(() => {
  const CLAVE = 'aeon-etapa', listas = [...document.querySelectorAll('[data-equipo]')], etapas = ['campana', 'mapas', 'final'];
  const lee = () => { try { return localStorage.getItem(CLAVE); } catch { return null; } }, guarda = e => { try { localStorage.setItem(CLAVE, e); } catch {} };
  const muestra = e => { for (const l of listas) { for (const b of l.querySelectorAll('[data-etapa]')) b.setAttribute('aria-pressed', b.dataset.etapa === e); for (const p of l.querySelectorAll('[data-panel]')) p.hidden = p.dataset.panel !== e; } };
  for (const l of listas) { const barra = l.querySelector('.etapas'); barra.hidden = false; barra.addEventListener('click', ev => { const b = ev.target.closest('[data-etapa]'); if (b) { guarda(b.dataset.etapa); muestra(b.dataset.etapa); } }); }
  if (listas.length) muestra(etapas.includes(lee()) ? lee() : etapas[0]);
})();
// Las gemas de asistencia, por su nombre en español o en inglés, que es como salen en casi todas las guías y tiendas. También se acuerda
(() => {
  const CLAVE = 'aeon-nombres', botones = [...document.querySelectorAll('[data-nombres]')], nombres = [...document.querySelectorAll('[data-en]')].map(e => ({ e, es: e.textContent }));
  let en = false; try { en = localStorage.getItem(CLAVE) === 'en'; } catch {}
  const pinta = () => { for (const { e, es } of nombres) { e.textContent = en ? e.dataset.en : es; e.lang = en ? 'en' : 'es'; } for (const b of botones) { b.hidden = false; b.textContent = `Ver los nombres en ${en ? 'español' : 'inglés'}`; } };
  for (const b of botones) b.onclick = () => { en = !en; try { localStorage.setItem(CLAVE, en ? 'en' : 'es'); } catch {} pinta(); };
  if (botones.length) pinta();
})();
