// Abierta como archivo suelto no hay portada del Atlas a la que volver
if (location.protocol === 'file:') document.querySelector('.atlas')?.remove();
// Una clase con varias guías enseña solo la elegida. Sin JavaScript se ven todas seguidas.
(() => {
  const builds = [...document.querySelectorAll('.build')], barra = document.querySelector('.pestanas'); let actual = builds[0];
  const muestra = () => {
    const v = builds.find(b => '#' + b.id === decodeURIComponent(location.hash)); actual = v || actual;
    if (barra) { builds.forEach(b => b.hidden = b !== actual); barra.querySelectorAll('a').forEach(a => a.hash === '#' + actual.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); if (v) barra.scrollIntoView(); }
    else if (v) scrollTo(0, 0);
    window.montarVisores && window.montarVisores();
  };
  if (builds.length) { addEventListener('hashchange', muestra); muestra(); }
})();
