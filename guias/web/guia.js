// Abierta como archivo suelto no hay portada del Atlas a la que volver
if (location.protocol === 'file:') document.querySelector('.atlas')?.remove();
// Pestañas entre las builds de una clase. Sin JavaScript se ven todas seguidas.
(() => {
  const builds = [...document.querySelectorAll('.build')], pest = [...document.querySelectorAll('[data-pestana]')];
  const muestra = () => {
    const id = decodeURIComponent(location.hash.slice(1)), v = builds.find(b => b.id === id) || builds[0];
    if (builds.length > 1) { builds.forEach(b => b.hidden = b !== v); pest.forEach(a => a.dataset.pestana === v.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
    window.montarVisores && window.montarVisores();
  };
  if (builds.length) { addEventListener('hashchange', muestra); muestra(); if (location.hash) scrollTo(0, 0); }
  pest.forEach(a => a.addEventListener('click', e => { e.preventDefault(); history.pushState(null, '', a.hash); muestra(); }));
  addEventListener('popstate', () => builds.length && muestra());
})();
